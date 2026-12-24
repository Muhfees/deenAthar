'use server';

import { revalidatePath } from 'next/cache';
import { ActionResult } from '@/app/admin/actions';
import { isValidDuaStatus, isValidUuid } from '@/lib/dua-validation';
import { isValidLearnSection } from '@/lib/learn';
import {
  checkLearnItemPublishEligibility,
  validateLearnItemInput,
} from '@/lib/learn-validation';
import { getAdminAuth } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

async function requireAdminSession() {
  const auth = await getAdminAuth();
  if (!auth.configured) {
    return {
      error: 'Supabase is not configured in .env.local yet.',
      supabase: null,
      userId: null,
    };
  }
  if (!auth.userId || !auth.isAdmin) {
    return {
      error: 'Administrator access is required for this action.',
      supabase: null,
      userId: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      error: 'Could not initialize database session.',
      supabase: null,
      userId: null,
    };
  }

  return { error: null, supabase, userId: auth.userId };
}

export async function saveLearnItemAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase || !session.userId) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateLearnItemInput({
    id: readString(formData, 'id'),
    section: readString(formData, 'section'),
    slug: readString(formData, 'slug'),
    sortOrder: readString(formData, 'sortOrder'),
    title: readString(formData, 'title'),
    summary: readString(formData, 'summary'),
    body: readString(formData, 'body'),
    arabicText: readString(formData, 'arabicText'),
    transliteration: readString(formData, 'transliteration'),
    sourceId: readString(formData, 'sourceId'),
    referenceNumber: readString(formData, 'referenceNumber'),
    grading: readString(formData, 'grading'),
    reviewerId: readString(formData, 'reviewerId'),
    status: readString(formData, 'status'),
  });

  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const data = validated.data;
  const itemPayload = {
    section: data.section,
    slug: data.slug,
    sort_order: data.sortOrder,
    arabic_text: data.arabicText,
    transliteration: data.transliteration,
    source_id: data.sourceId,
    reference_number: data.referenceNumber,
    grading: data.grading,
    reviewer_id: data.reviewerId,
    status: data.status,
  };

  let savedItemId = data.id;

  if (savedItemId) {
    const { error } = await session.supabase
      .from('learn_items')
      .update(itemPayload)
      .eq('id', savedItemId);

    if (error) {
      return { ok: false, message: `Could not update entry: ${error.message}` };
    }
  } else {
    const { data: inserted, error } = await session.supabase
      .from('learn_items')
      .insert({ ...itemPayload, created_by: session.userId })
      .select('id')
      .single();

    if (error || !inserted) {
      return {
        ok: false,
        message: `Could not create entry: ${error?.message ?? 'Unknown error'}`,
      };
    }

    savedItemId = inserted.id;
  }

  const { error: transError } = await session.supabase
    .from('learn_item_translations')
    .upsert(
      {
        learn_item_id: savedItemId,
        language_code: 'en',
        title: data.title,
        summary: data.summary,
        body: data.body,
        is_reviewed: data.status !== 'draft',
        reviewer_id: data.reviewerId,
      },
      { onConflict: 'learn_item_id,language_code' }
    );

  if (transError) {
    return {
      ok: false,
      message: `Saved entry, but English translation failed: ${transError.message}`,
    };
  }

  revalidatePath('/admin/learn');
  revalidatePath(`/${data.section}`);
  revalidatePath(`/${data.section}/${data.slug}`);
  return { ok: true, message: `Saved "${data.title}" (${data.status}).` };
}

export async function updateLearnItemStatusAction(
  itemId: string,
  nextStatus: string
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  if (!isValidUuid(itemId) || !isValidDuaStatus(nextStatus)) {
    return { ok: false, message: 'Invalid entry ID or status.' };
  }

  const { data: existing, error: fetchError } = await session.supabase
    .from('learn_items')
    .select(
      'section, slug, arabic_text, source_id, reviewer_id, reference_number, grading, learn_item_translations(language_code, title, body)'
    )
    .eq('id', itemId)
    .maybeSingle();

  if (fetchError || !existing || !isValidLearnSection(existing.section)) {
    return { ok: false, message: 'Entry not found.' };
  }

  const translations = Array.isArray(existing.learn_item_translations)
    ? existing.learn_item_translations
    : [];
  const english = translations.find(
    (row: { language_code: string }) => row.language_code === 'en'
  );

  if (nextStatus === 'published') {
    const publishError = checkLearnItemPublishEligibility({
      section: existing.section,
      sourceId: existing.source_id,
      reviewerId: existing.reviewer_id,
      referenceNumber: existing.reference_number ?? '',
      grading: existing.grading ?? '',
      arabicText: existing.arabic_text ?? null,
      title: english?.title ?? '',
      body: english?.body ?? '',
    });
    if (publishError) {
      return { ok: false, message: publishError };
    }
  }

  const { error: updateError } = await session.supabase
    .from('learn_items')
    .update({ status: nextStatus })
    .eq('id', itemId);

  if (updateError) {
    return {
      ok: false,
      message: `Could not update status: ${updateError.message}`,
    };
  }

  revalidatePath('/admin/learn');
  revalidatePath(`/${existing.section}`);
  revalidatePath(`/${existing.section}/${existing.slug}`);
  return { ok: true, message: `Updated status to "${nextStatus}".` };
}
