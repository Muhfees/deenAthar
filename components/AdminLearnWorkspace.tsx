'use client';

import Link from 'next/link';
import { useActionState, useState, useTransition } from 'react';
import { ActionResult, signOutAdminAction } from '@/app/admin/actions';
import {
  saveLearnItemAction,
  updateLearnItemStatusAction,
} from '@/app/admin/learn/actions';
import { NEEDS_SOURCE_MARKER } from '@/lib/dua-validation';
import { DuaReviewer, DuaSource, DuaStatus } from '@/lib/duas';
import {
  LEARN_SECTION_LIST,
  LEARN_SECTIONS,
  LearnItemRecord,
  LearnSectionSlug,
} from '@/lib/learn';

interface AdminLearnWorkspaceProps {
  items: LearnItemRecord[];
  sources: DuaSource[];
  reviewers: DuaReviewer[];
  adminEmail: string;
  loadError: string | null;
}

type SectionFilter = 'all' | LearnSectionSlug;
type StatusFilter = 'all' | DuaStatus;

export function AdminLearnWorkspace({
  items,
  sources,
  reviewers,
  adminEmail,
  loadError,
}: AdminLearnWorkspaceProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [editingItem, setEditingItem] = useState<LearnItemRecord | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<ActionResult | null>(
    null
  );
  const [isStatusPending, startStatusTransition] = useTransition();

  const [formState, formAction, pending] = useActionState(
    saveLearnItemAction,
    null
  );

  const filteredItems = items.filter((item) => {
    if (sectionFilter !== 'all' && item.section !== sectionFilter) {
      return false;
    }
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }
    return true;
  });

  function handleQuickStatusChange(itemId: string, nextStatus: DuaStatus) {
    setStatusFeedback(null);
    startStatusTransition(async () => {
      const result = await updateLearnItemStatusAction(itemId, nextStatus);
      setStatusFeedback(result);
    });
  }

  return (
    <div className="admin-stack">
      <div className="admin-topbar card">
        <div>
          <span className="badge">Admin workspace</span>
          <h1 className="page-title admin-title">Learn content review</h1>
          <p className="muted-note">
            Signed in as <strong>{adminEmail}</strong>. Manage 99 Names, Prophet
            stories, Hadith, and New to Islam with the same mandatory source and
            reviewer publish rules.
          </p>
          <nav className="dua-category-list admin-nav-tabs" aria-label="Admin sections">
            <Link href="/admin" className="dua-category-chip">
              Du&apos;as &amp; Sources
            </Link>
            <Link
              href="/admin/learn"
              className="dua-category-chip dua-category-chip-active"
            >
              Learn pages
            </Link>
          </nav>
        </div>

        <form action={signOutAdminAction}>
          <button type="submit" className="btn btn-secondary">
            Sign out
          </button>
        </form>
      </div>

      {loadError && (
        <p role="alert" className="location-status location-status-error">
          {loadError}
        </p>
      )}

      {/* List & filters */}
      <section className="card admin-section" aria-labelledby="admin-learn-list">
        <div className="admin-section-header">
          <h2 id="admin-learn-list" className="schedule-title">
            All Learn entries ({items.length})
          </h2>
          <div className="admin-filter-row" role="group" aria-label="Filter by status">
            {(['all', 'draft', 'reviewed', 'published'] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={
                  statusFilter === status
                    ? 'tasbih-preset-btn tasbih-preset-btn-active'
                    : 'tasbih-preset-btn'
                }
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="dua-category-list" role="group" aria-label="Filter by section">
          <button
            type="button"
            className={
              sectionFilter === 'all'
                ? 'dua-category-chip dua-category-chip-active'
                : 'dua-category-chip'
            }
            aria-pressed={sectionFilter === 'all'}
            onClick={() => setSectionFilter('all')}
          >
            All sections
          </button>
          {LEARN_SECTION_LIST.map((sec) => (
            <button
              key={sec.slug}
              type="button"
              className={
                sectionFilter === sec.slug
                  ? 'dua-category-chip dua-category-chip-active'
                  : 'dua-category-chip'
              }
              aria-pressed={sectionFilter === sec.slug}
              onClick={() => setSectionFilter(sec.slug)}
            >
              {sec.shortLabel}
            </button>
          ))}
        </div>

        {statusFeedback && (
          <p
            role={statusFeedback.ok ? 'status' : 'alert'}
            className={
              statusFeedback.ok
                ? 'location-status location-status-info'
                : 'location-status location-status-error'
            }
          >
            {statusFeedback.message}
          </p>
        )}

        {filteredItems.length === 0 ? (
          <p className="muted-note">
            No Learn entries in this view yet. Use the form below to add a draft
            (and add source books or reviewers in <Link href="/admin" className="inline-link">/admin</Link>).
          </p>
        ) : (
          <div className="admin-dua-list">
            {filteredItems.map((item) => (
              <article key={item.id} className="admin-dua-row">
                <div className="admin-dua-info">
                  <div className="admin-dua-badges">
                    <span className={`status-pill status-pill-${item.status}`}>
                      {item.status}
                    </span>
                    <span className="badge">
                      {LEARN_SECTIONS[item.section].shortLabel}
                    </span>
                    {item.sortOrder > 0 && (
                      <span className="badge">#{item.sortOrder}</span>
                    )}
                  </div>
                  <h3 className="admin-dua-title">
                    {item.english?.title ?? item.slug}
                  </h3>
                  <p className="admin-dua-meta">
                    Source: {item.source?.bookName ?? NEEDS_SOURCE_MARKER} (
                    {item.referenceNumber}) &middot; Grading: {item.grading}{' '}
                    &middot; Reviewer: {item.reviewer?.fullName ?? 'Unassigned'}
                  </p>
                </div>

                <div className="admin-dua-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingItem(item)}
                  >
                    Edit
                  </button>
                  {item.status !== 'reviewed' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(item.id, 'reviewed')}
                    >
                      Mark reviewed
                    </button>
                  )}
                  {item.status !== 'published' ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(item.id, 'published')}
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-night"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(item.id, 'draft')}
                    >
                      Move to draft
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Add / Edit form */}
      <section className="card admin-section" aria-labelledby="admin-learn-editor">
        <div className="admin-section-header">
          <h2 id="admin-learn-editor" className="schedule-title">
            {editingItem
              ? `Edit: ${editingItem.english?.title ?? editingItem.slug}`
              : 'Add new Learn entry'}
          </h2>
          {editingItem && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingItem(null)}
            >
              Start a new entry
            </button>
          )}
        </div>

        <form
          key={editingItem?.id ?? 'new-learn-item'}
          action={formAction}
          className="admin-form"
        >
          {editingItem && (
            <input type="hidden" name="id" value={editingItem.id} />
          )}

          <div className="admin-three-col">
            <div className="field-group">
              <label htmlFor="learn-section" className="field-label">
                Section
              </label>
              <select
                id="learn-section"
                name="section"
                defaultValue={editingItem?.section ?? '99-names'}
                className="select-control"
              >
                {LEARN_SECTION_LIST.map((sec) => (
                  <option key={sec.slug} value={sec.slug}>
                    {sec.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="learn-title" className="field-label">
                English title
              </label>
              <input
                id="learn-title"
                name="title"
                type="text"
                required
                defaultValue={editingItem?.english?.title ?? ''}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="learn-sort" className="field-label">
                Order number (e.g. 1–99)
              </label>
              <input
                id="learn-sort"
                name="sortOrder"
                type="number"
                min={0}
                max={9999}
                defaultValue={editingItem?.sortOrder ?? 0}
                className="input-control"
              />
            </div>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="learn-slug" className="field-label">
                URL slug (optional — auto-generated if blank)
              </label>
              <input
                id="learn-slug"
                name="slug"
                type="text"
                defaultValue={editingItem?.slug ?? ''}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="learn-translit" className="field-label">
                Transliteration (optional)
              </label>
              <input
                id="learn-translit"
                name="transliteration"
                type="text"
                defaultValue={editingItem?.transliteration ?? ''}
                className="input-control"
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="learn-arabic" className="field-label">
              Arabic text (required to publish 99 Names &amp; Hadith)
            </label>
            <textarea
              id="learn-arabic"
              name="arabicText"
              rows={3}
              lang="ar"
              dir="rtl"
              defaultValue={editingItem?.arabicText ?? ''}
              className="textarea-control arabic-text"
            />
          </div>

          <div className="field-group">
            <label htmlFor="learn-summary" className="field-label">
              Short summary (optional)
            </label>
            <input
              id="learn-summary"
              name="summary"
              type="text"
              defaultValue={editingItem?.english?.summary ?? ''}
              className="input-control"
            />
          </div>

          <div className="field-group">
            <label htmlFor="learn-body" className="field-label">
              Body / meaning / translation (English)
            </label>
            <textarea
              id="learn-body"
              name="body"
              required
              rows={5}
              defaultValue={editingItem?.english?.body ?? ''}
              className="textarea-control"
            />
          </div>

          <div className="admin-three-col">
            <div className="field-group">
              <label htmlFor="learn-source" className="field-label">
                Source book (required to publish)
              </label>
              <select
                id="learn-source"
                name="sourceId"
                defaultValue={editingItem?.source?.id ?? ''}
                className="select-control"
              >
                <option value="">{NEEDS_SOURCE_MARKER}</option>
                {sources.map((src) => (
                  <option key={src.id} value={src.id}>
                    {src.bookName}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="learn-reference" className="field-label">
                Reference number / citation
              </label>
              <input
                id="learn-reference"
                name="referenceNumber"
                type="text"
                defaultValue={
                  editingItem?.referenceNumber ?? NEEDS_SOURCE_MARKER
                }
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="learn-grading" className="field-label">
                Grading (required for Hadith)
              </label>
              <input
                id="learn-grading"
                name="grading"
                type="text"
                defaultValue={editingItem?.grading ?? NEEDS_SOURCE_MARKER}
                className="input-control"
              />
            </div>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="learn-reviewer" className="field-label">
                Reviewer (required to publish)
              </label>
              <select
                id="learn-reviewer"
                name="reviewerId"
                defaultValue={editingItem?.reviewer?.id ?? ''}
                className="select-control"
              >
                <option value="">Unassigned</option>
                {reviewers.map((rev) => (
                  <option key={rev.id} value={rev.id}>
                    {rev.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="learn-status" className="field-label">
                Status
              </label>
              <select
                id="learn-status"
                name="status"
                defaultValue={editingItem?.status ?? 'draft'}
                className="select-control"
              >
                <option value="draft">Draft</option>
                <option value="reviewed">Reviewed</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {formState && (
            <p
              role={formState.ok ? 'status' : 'alert'}
              className={
                formState.ok
                  ? 'location-status location-status-info'
                  : 'location-status location-status-error'
              }
            >
              {formState.message}
            </p>
          )}

          <div className="placeholder-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={pending}
            >
              {pending
                ? 'Saving...'
                : editingItem
                  ? 'Update entry'
                  : 'Save entry'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
