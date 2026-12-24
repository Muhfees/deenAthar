'use client';

import Link from 'next/link';
import { useActionState, useState, useTransition } from 'react';
import {
  ActionResult,
  createCategoryAction,
  createReviewerAction,
  createSourceAction,
  saveDuaAction,
  scheduleDailyDuaAction,
  signOutAdminAction,
  updateDuaStatusAction,
} from '@/app/admin/actions';
import { NEEDS_SOURCE_MARKER } from '@/lib/dua-validation';
import { AdminDashboardData, DuaRecord, DuaStatus } from '@/lib/duas';

interface AdminWorkspaceProps {
  data: AdminDashboardData;
  adminEmail: string;
  todayIso: string;
}

type StatusFilter = 'all' | DuaStatus;

export function AdminWorkspace({
  data,
  adminEmail,
  todayIso,
}: AdminWorkspaceProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [editingDua, setEditingDua] = useState<DuaRecord | null>(null);
  const [statusActionFeedback, setStatusActionFeedback] =
    useState<ActionResult | null>(null);
  const [isStatusPending, startStatusTransition] = useTransition();

  const [duaFormState, duaFormAction, duaPending] = useActionState(
    saveDuaAction,
    null
  );
  const [categoryState, categoryAction, categoryPending] = useActionState(
    createCategoryAction,
    null
  );
  const [sourceState, sourceAction, sourcePending] = useActionState(
    createSourceAction,
    null
  );
  const [reviewerState, reviewerAction, reviewerPending] = useActionState(
    createReviewerAction,
    null
  );
  const [dailyState, dailyAction, dailyPending] = useActionState(
    scheduleDailyDuaAction,
    null
  );

  const filteredDuas =
    statusFilter === 'all'
      ? data.duas
      : data.duas.filter((dua) => dua.status === statusFilter);
  const publishedDuas = data.duas.filter((dua) => dua.status === 'published');

  function handleQuickStatusChange(duaId: string, nextStatus: DuaStatus) {
    setStatusActionFeedback(null);
    startStatusTransition(async () => {
      const result = await updateDuaStatusAction(duaId, nextStatus);
      setStatusActionFeedback(result);
    });
  }

  return (
    <div className="admin-stack">
      <div className="admin-topbar card">
        <div>
          <span className="badge">Admin workspace</span>
          <h1 className="page-title admin-title">Du&apos;as review &amp; publishing</h1>
          <p className="muted-note">
            Signed in as <strong>{adminEmail}</strong>. The database refuses to
            publish any du&apos;a without a verified source, reference, grading,
            and reviewer.
          </p>
          <nav className="dua-category-list admin-nav-tabs" aria-label="Admin sections">
            <Link
              href="/admin"
              className="dua-category-chip dua-category-chip-active"
            >
              Du&apos;as &amp; Sources
            </Link>
            <Link href="/admin/learn" className="dua-category-chip">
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

      {data.error && (
        <p role="alert" className="location-status location-status-error">
          {data.error}
        </p>
      )}

      {/* Du'a list & quick status transitions */}
      <section className="card admin-section" aria-labelledby="admin-duas-list">
        <div className="admin-section-header">
          <h2 id="admin-duas-list" className="schedule-title">
            All du&apos;as ({data.duas.length})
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

        {statusActionFeedback && (
          <p
            role={statusActionFeedback.ok ? 'status' : 'alert'}
            className={
              statusActionFeedback.ok
                ? 'location-status location-status-info'
                : 'location-status location-status-error'
            }
          >
            {statusActionFeedback.message}
          </p>
        )}

        {filteredDuas.length === 0 ? (
          <p className="muted-note">
            No du&apos;as in this view yet. Add a source, reviewer, category, and
            du&apos;a below.
          </p>
        ) : (
          <div className="admin-dua-list">
            {filteredDuas.map((dua) => (
              <article key={dua.id} className="admin-dua-row">
                <div className="admin-dua-info">
                  <div className="admin-dua-badges">
                    <span className={`status-pill status-pill-${dua.status}`}>
                      {dua.status}
                    </span>
                    {dua.category && (
                      <span className="badge">{dua.category.name}</span>
                    )}
                  </div>
                  <h3 className="admin-dua-title">
                    {dua.english?.title ?? dua.slug}
                  </h3>
                  <p className="admin-dua-meta">
                    Source: {dua.source?.bookName ?? NEEDS_SOURCE_MARKER} ({dua.referenceNumber}) &middot;
                    Grading: {dua.grading} &middot;
                    Reviewer: {dua.reviewer?.fullName ?? 'Unassigned'}
                  </p>
                </div>

                <div className="admin-dua-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingDua(dua)}
                  >
                    Edit
                  </button>
                  {dua.status !== 'reviewed' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(dua.id, 'reviewed')}
                    >
                      Mark reviewed
                    </button>
                  )}
                  {dua.status !== 'published' ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(dua.id, 'published')}
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-night"
                      disabled={isStatusPending}
                      onClick={() => handleQuickStatusChange(dua.id, 'draft')}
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

      {/* Add / Edit Du'a form */}
      <section className="card admin-section" aria-labelledby="admin-dua-editor">
        <div className="admin-section-header">
          <h2 id="admin-dua-editor" className="schedule-title">
            {editingDua
              ? `Edit du'a: ${editingDua.english?.title ?? editingDua.slug}`
              : "Add new du'a"}
          </h2>
          {editingDua && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingDua(null)}
            >
              Start a new du&apos;a
            </button>
          )}
        </div>

        <form
          key={editingDua?.id ?? 'new-dua'}
          action={duaFormAction}
          className="admin-form"
        >
          {editingDua && <input type="hidden" name="id" value={editingDua.id} />}

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="dua-title" className="field-label">
                English title
              </label>
              <input
                id="dua-title"
                name="title"
                type="text"
                required
                defaultValue={editingDua?.english?.title ?? ''}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="dua-slug" className="field-label">
                URL slug (optional — auto-generated if blank)
              </label>
              <input
                id="dua-slug"
                name="slug"
                type="text"
                defaultValue={editingDua?.slug ?? ''}
                placeholder="e.g. before-sleeping"
                className="input-control"
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="dua-arabic" className="field-label">
              Arabic text
            </label>
            <textarea
              id="dua-arabic"
              name="arabicText"
              required
              rows={3}
              lang="ar"
              dir="rtl"
              defaultValue={editingDua?.arabicText ?? ''}
              className="textarea-control arabic-text"
            />
          </div>

          <div className="field-group">
            <label htmlFor="dua-translit" className="field-label">
              Transliteration
            </label>
            <textarea
              id="dua-translit"
              name="transliteration"
              rows={2}
              defaultValue={editingDua?.transliteration ?? ''}
              className="textarea-control"
            />
          </div>

          <div className="field-group">
            <label htmlFor="dua-translation" className="field-label">
              English translation
            </label>
            <textarea
              id="dua-translation"
              name="translation"
              required
              rows={3}
              defaultValue={editingDua?.english?.translation ?? ''}
              className="textarea-control"
            />
          </div>

          <div className="field-group">
            <label htmlFor="dua-context" className="field-label">
              Context or notes (optional)
            </label>
            <textarea
              id="dua-context"
              name="virtueOrContext"
              rows={2}
              defaultValue={editingDua?.english?.virtueOrContext ?? ''}
              className="textarea-control"
            />
          </div>

          <div className="admin-three-col">
            <div className="field-group">
              <label htmlFor="dua-category" className="field-label">
                Category
              </label>
              <select
                id="dua-category"
                name="categoryId"
                defaultValue={editingDua?.category?.id ?? ''}
                className="select-control"
              >
                <option value="">Uncategorized</option>
                {data.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="dua-source" className="field-label">
                Source book (required to publish)
              </label>
              <select
                id="dua-source"
                name="sourceId"
                defaultValue={editingDua?.source?.id ?? ''}
                className="select-control"
              >
                <option value="">{NEEDS_SOURCE_MARKER}</option>
                {data.sources.map((src) => (
                  <option key={src.id} value={src.id}>
                    {src.bookName}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="dua-reviewer" className="field-label">
                Reviewer (required to publish)
              </label>
              <select
                id="dua-reviewer"
                name="reviewerId"
                defaultValue={editingDua?.reviewer?.id ?? ''}
                className="select-control"
              >
                <option value="">Unassigned</option>
                {data.reviewers.map((rev) => (
                  <option key={rev.id} value={rev.id}>
                    {rev.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-three-col">
            <div className="field-group">
              <label htmlFor="dua-reference" className="field-label">
                Reference number
              </label>
              <input
                id="dua-reference"
                name="referenceNumber"
                type="text"
                defaultValue={editingDua?.referenceNumber ?? NEEDS_SOURCE_MARKER}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="dua-grading" className="field-label">
                Grading
              </label>
              <input
                id="dua-grading"
                name="grading"
                type="text"
                defaultValue={editingDua?.grading ?? NEEDS_SOURCE_MARKER}
                placeholder="e.g. Sahih"
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="dua-status" className="field-label">
                Status
              </label>
              <select
                id="dua-status"
                name="status"
                defaultValue={editingDua?.status ?? 'draft'}
                className="select-control"
              >
                <option value="draft">Draft</option>
                <option value="reviewed">Reviewed</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {duaFormState && (
            <p
              role={duaFormState.ok ? 'status' : 'alert'}
              className={
                duaFormState.ok
                  ? 'location-status location-status-info'
                  : 'location-status location-status-error'
              }
            >
              {duaFormState.message}
            </p>
          )}

          <div className="placeholder-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={duaPending}
            >
              {duaPending
                ? 'Saving...'
                : editingDua
                  ? "Update du'a"
                  : "Save du'a"}
            </button>
          </div>
        </form>
      </section>

      {/* Supporting reference tables & daily schedule */}
      <div className="admin-two-col">
        <section className="card admin-section" aria-labelledby="admin-daily-heading">
          <h2 id="admin-daily-heading" className="schedule-title">
            Schedule Du&apos;a of the day
          </h2>
          <form action={dailyAction} className="admin-form">
            <div className="field-group">
              <label htmlFor="daily-date" className="field-label">
                Date (Asia/Colombo)
              </label>
              <input
                id="daily-date"
                name="contentDate"
                type="date"
                required
                defaultValue={todayIso}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="daily-dua-select" className="field-label">
                Published du&apos;a
              </label>
              <select
                id="daily-dua-select"
                name="duaId"
                required
                className="select-control"
              >
                <option value="">Select a published du&apos;a</option>
                {publishedDuas.map((dua) => (
                  <option key={dua.id} value={dua.id}>
                    {dua.english?.title ?? dua.slug}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="daily-status" className="field-label">
                Schedule status
              </label>
              <select
                id="daily-status"
                name="status"
                defaultValue="published"
                className="select-control"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            {dailyState && (
              <p
                role={dailyState.ok ? 'status' : 'alert'}
                className={
                  dailyState.ok
                    ? 'location-status location-status-info'
                    : 'location-status location-status-error'
                }
              >
                {dailyState.message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-night"
              disabled={dailyPending || publishedDuas.length === 0}
            >
              {dailyPending ? 'Saving...' : "Save daily du'a"}
            </button>
          </form>

          {data.dailySchedule.length > 0 && (
            <ul className="admin-mini-list">
              {data.dailySchedule.map((item) => (
                <li key={item.id}>
                  <strong>{item.contentDate}</strong>: {item.duaTitle} ({item.status})
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card admin-section" aria-labelledby="admin-categories-heading">
          <h2 id="admin-categories-heading" className="schedule-title">
            Add category ({data.categories.length})
          </h2>
          <form action={categoryAction} className="admin-form">
            <div className="field-group">
              <label htmlFor="cat-name" className="field-label">
                Category name
              </label>
              <input
                id="cat-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Morning & Evening"
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="cat-desc" className="field-label">
                Short description (optional)
              </label>
              <input
                id="cat-desc"
                name="description"
                type="text"
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="cat-sort" className="field-label">
                Sort order
              </label>
              <input
                id="cat-sort"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={data.categories.length + 1}
                className="input-control"
              />
            </div>

            {categoryState && (
              <p
                role={categoryState.ok ? 'status' : 'alert'}
                className={
                  categoryState.ok
                    ? 'location-status location-status-info'
                    : 'location-status location-status-error'
                }
              >
                {categoryState.message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-night"
              disabled={categoryPending}
            >
              {categoryPending ? 'Adding...' : 'Add category'}
            </button>
          </form>
        </section>

        <section className="card admin-section" aria-labelledby="admin-sources-heading">
          <h2 id="admin-sources-heading" className="schedule-title">
            Add source book ({data.sources.length})
          </h2>
          <form action={sourceAction} className="admin-form">
            <div className="field-group">
              <label htmlFor="source-book" className="field-label">
                Book name
              </label>
              <input
                id="source-book"
                name="bookName"
                type="text"
                required
                placeholder="e.g. Sahih al-Bukhari"
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="source-author" className="field-label">
                Author (optional)
              </label>
              <input
                id="source-author"
                name="author"
                type="text"
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="source-notes" className="field-label">
                Notes (optional)
              </label>
              <input
                id="source-notes"
                name="notes"
                type="text"
                className="input-control"
              />
            </div>

            {sourceState && (
              <p
                role={sourceState.ok ? 'status' : 'alert'}
                className={
                  sourceState.ok
                    ? 'location-status location-status-info'
                    : 'location-status location-status-error'
                }
              >
                {sourceState.message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-night"
              disabled={sourcePending}
            >
              {sourcePending ? 'Adding...' : 'Add source'}
            </button>
          </form>
        </section>

        <section className="card admin-section" aria-labelledby="admin-reviewers-heading">
          <h2 id="admin-reviewers-heading" className="schedule-title">
            Add reviewer ({data.reviewers.length})
          </h2>
          <form action={reviewerAction} className="admin-form">
            <div className="field-group">
              <label htmlFor="reviewer-name" className="field-label">
                Reviewer full name
              </label>
              <input
                id="reviewer-name"
                name="fullName"
                type="text"
                required
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label htmlFor="reviewer-creds" className="field-label">
                Credentials (optional)
              </label>
              <input
                id="reviewer-creds"
                name="credentials"
                type="text"
                className="input-control"
              />
            </div>

            {reviewerState && (
              <p
                role={reviewerState.ok ? 'status' : 'alert'}
                className={
                  reviewerState.ok
                    ? 'location-status location-status-info'
                    : 'location-status location-status-error'
                }
              >
                {reviewerState.message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-night"
              disabled={reviewerPending}
            >
              {reviewerPending ? 'Adding...' : 'Add reviewer'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
