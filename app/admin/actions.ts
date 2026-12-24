'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  checkDuaPublishEligibility,
  isValidDuaStatus,
  isValidUuid,
  validateCategoryInput,
  validateDailyDuaInput,
  validateDuaInput,
  validateReviewerInput,
  validateSourceInput,
} from '@/lib/dua-validation';
import { getAdminAuth } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface ActionResult {
  ok: boolean;
  message: string;
}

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

export async function signInAdminAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = readString(formData, 'email').trim();
  const password = readString(formData, 'password');

  if (!email || !password) {
    return { ok: false, message: 'Please enter both email and password.' };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      message: 'Supabase environment variables are not set in .env.local.',
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      ok: false,
      message: 'Invalid email or password. Please check your credentials.',
    };
  }

  redirect('/admin');
}

export async function signOutAdminAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}

export async function createCategoryAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateCategoryInput({
    name: readString(formData, 'name'),
    slug: readString(formData, 'slug'),
    description: readString(formData, 'description'),
    sortOrder: readString(formData, 'sortOrder'),
  });
  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const { error } = await session.supabase.from('categories').insert({
    name: validated.data.name,
    slug: validated.data.slug,
    description: validated.data.description,
    sort_order: validated.data.sortOrder,
    is_published: true,
  });

  if (error) {
    return { ok: false, message: `Could not create category: ${error.message}` };
  }

  revalidatePath('/admin');
  revalidatePath('/duas');
  return { ok: true, message: `Added category "${validated.data.name}".` };
}

export async function createSourceAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateSourceInput({
    bookName: readString(formData, 'bookName'),
    author: readString(formData, 'author'),
    notes: readString(formData, 'notes'),
  });
  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const { error } = await session.supabase.from('sources').insert({
    book_name: validated.data.bookName,
    author: validated.data.author,
    notes: validated.data.notes,
  });

  if (error) {
    return { ok: false, message: `Could not create source: ${error.message}` };
  }

  revalidatePath('/admin');
  return { ok: true, message: `Added source book "${validated.data.bookName}".` };
}

export async function createReviewerAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateReviewerInput({
    fullName: readString(formData, 'fullName'),
    credentials: readString(formData, 'credentials'),
  });
  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const { error } = await session.supabase.from('reviewers').insert({
    full_name: validated.data.fullName,
    credentials: validated.data.credentials,
    is_active: true,
  });

  if (error) {
    return { ok: false, message: `Could not create reviewer: ${error.message}` };
  }

  revalidatePath('/admin');
  return { ok: true, message: `Added reviewer "${validated.data.fullName}".` };
}

export async function saveDuaAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase || !session.userId) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateDuaInput({
    id: readString(formData, 'id'),
    slug: readString(formData, 'slug'),
    categoryId: readString(formData, 'categoryId'),
    title: readString(formData, 'title'),
    arabicText: readString(formData, 'arabicText'),
    transliteration: readString(formData, 'transliteration'),
    translation: readString(formData, 'translation'),
    virtueOrContext: readString(formData, 'virtueOrContext'),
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
  const duaPayload = {
    slug: data.slug,
    category_id: data.categoryId,
    arabic_text: data.arabicText,
    transliteration: data.transliteration,
    source_id: data.sourceId,
    reference_number: data.referenceNumber,
    grading: data.grading,
    reviewer_id: data.reviewerId,
    status: data.status,
  };

  let savedDuaId = data.id;

  if (savedDuaId) {
    const { error } = await session.supabase
      .from('duas')
      .update(duaPayload)
      .eq('id', savedDuaId);

    if (error) {
      return { ok: false, message: `Could not update du'a: ${error.message}` };
    }
  } else {
    const { data: inserted, error } = await session.supabase
      .from('duas')
      .insert({ ...duaPayload, created_by: session.userId })
      .select('id')
      .single();

    if (error || !inserted) {
      return {
        ok: false,
        message: `Could not create du'a: ${error?.message ?? 'Unknown error'}`,
      };
    }

    savedDuaId = inserted.id;
  }

  const { error: transError } = await session.supabase
    .from('dua_translations')
    .upsert(
      {
        dua_id: savedDuaId,
        language_code: 'en',
        title: data.title,
        translation: data.translation,
        virtue_or_context: data.virtueOrContext,
        is_reviewed: data.status !== 'draft',
        reviewer_id: data.reviewerId,
      },
      { onConflict: 'dua_id,language_code' }
    );

  if (transError) {
    return {
      ok: false,
      message: `Saved du'a record, but English translation failed: ${transError.message}`,
    };
  }

  revalidatePath('/admin');
  revalidatePath('/duas');
  revalidatePath(`/duas/${data.slug}`);
  return {
    ok: true,
    message: `Saved "${data.title}" (${data.status}).`,
  };
}

export async function updateDuaStatusAction(
  duaId: string,
  nextStatus: string
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  if (!isValidUuid(duaId) || !isValidDuaStatus(nextStatus)) {
    return { ok: false, message: 'Invalid du\'a ID or status.' };
  }

  const { data: existing, error: fetchError } = await session.supabase
    .from('duas')
    .select(
      'slug, arabic_text, source_id, reviewer_id, reference_number, grading, dua_translations(language_code, title, translation)'
    )
    .eq('id', duaId)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, message: 'Du\'a not found.' };
  }

  const translations = Array.isArray(existing.dua_translations)
    ? existing.dua_translations
    : [];
  const english = translations.find(
    (item: { language_code: string }) => item.language_code === 'en'
  );

  if (nextStatus === 'published') {
    const publishError = checkDuaPublishEligibility({
      sourceId: existing.source_id,
      reviewerId: existing.reviewer_id,
      referenceNumber: existing.reference_number ?? '',
      grading: existing.grading ?? '',
      arabicText: existing.arabic_text ?? '',
      title: english?.title ?? '',
      translation: english?.translation ?? '',
    });
    if (publishError) {
      return { ok: false, message: publishError };
    }
  }

  const { error: updateError } = await session.supabase
    .from('duas')
    .update({ status: nextStatus })
    .eq('id', duaId);

  if (updateError) {
    return {
      ok: false,
      message: `Could not change status: ${updateError.message}`,
    };
  }

  revalidatePath('/admin');
  revalidatePath('/duas');
  revalidatePath(`/duas/${existing.slug}`);
  return { ok: true, message: `Updated status to "${nextStatus}".` };
}

export async function scheduleDailyDuaAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireAdminSession();
  if (session.error || !session.supabase) {
    return { ok: false, message: session.error ?? 'Unauthorized.' };
  }

  const validated = validateDailyDuaInput({
    contentDate: readString(formData, 'contentDate'),
    duaId: readString(formData, 'duaId'),
    status: readString(formData, 'status'),
  });
  if (!validated.ok) {
    return { ok: false, message: validated.error };
  }

  const { error } = await session.supabase.from('daily_content').upsert(
    {
      content_date: validated.data.contentDate,
      content_type: 'dua',
      dua_id: validated.data.duaId,
      status: validated.data.status,
    },
    { onConflict: 'content_date,content_type' }
  );

  if (error) {
    return {
      ok: false,
      message: `Could not schedule daily du'a: ${error.message}`,
    };
  }

  revalidatePath('/admin');
  revalidatePath('/duas');
  return {
    ok: true,
    message: `Scheduled Du'a of the day for ${validated.data.contentDate}.`,
  };
}
