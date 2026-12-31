import { useState } from "react";
import { Plus, Star } from "lucide-react";
import { useProtocolContent } from "@/context/useProtocolContent";
import type { StateMigrationGuideContent } from "@/data/protocolContent";
import { CmsCard, CmsEmptyState, CmsSectionHeader } from "@/components/cms/CmsPrimitives";
import {
  cn,
  FIELD_CLASS,
  LABEL_CLASS,
  makeId,
  moveItem,
  TEXTAREA_CLASS,
} from "@/components/cms/cmsStyles";

type NotifyFn = (kind: "ok" | "err", text: string) => void;

type GuideEditorTab =
  | "header"
  | "phases"
  | "deadlines"
  | "requirements"
  | "arrival"
  | "faq"
  | "tiers";

const SUB_TABS: { id: GuideEditorTab; label: string }[] = [
  { id: "header", label: "Header & CTAs" },
  { id: "phases", label: "01 Phases" },
  { id: "deadlines", label: "02 Deadlines" },
  { id: "requirements", label: "03 Requirements" },
  { id: "arrival", label: "04 After Arrival" },
  { id: "faq", label: "05 FAQ" },
  { id: "tiers", label: "06 Tier Table" },
];

export function CmsStateMigrationGuideEditor({
  onNotify,
  focusItemId,
}: {
  onNotify: NotifyFn;
  focusItemId?: string | null;
}) {
  const { content, updateSection, resetSection } = useProtocolContent();
  const guide = content.stateMigrationGuide;

  const [activeTab, setActiveTab] = useState<GuideEditorTab>(() => {
    if (!focusItemId) return "header";
    if (guide.phases.some((p) => p.id === focusItemId)) return "phases";
    if (guide.deadlines.some((d) => d.id === focusItemId)) return "deadlines";
    if (guide.requirements.some((r) => r.id === focusItemId)) return "requirements";
    if (guide.arrivalCards.some((a) => a.id === focusItemId)) return "arrival";
    if (guide.faqItems.some((f) => f.id === focusItemId)) return "faq";
    if (guide.tierRows.some((t) => t.id === focusItemId)) return "tiers";
    return "header";
  });
  const [expandedId, setExpandedId] = useState<string | null>(focusItemId ?? null);

  const patch = (partial: Partial<StateMigrationGuideContent>) => {
    updateSection("stateMigrationGuide", { ...guide, ...partial });
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-5">
      <CmsSectionHeader
        eyebrow="Homepage Section"
        title="State Migration Guide"
        description="Edit every heading, phase, deadline, checklist requirement, post-arrival card, FAQ item, historical tier threshold, and pass cost shown in the State Migration Guide."
        onReset={() => {
          resetSection("stateMigrationGuide");
          setExpandedId(null);
          onNotify("ok", "Restored default State Migration Guide content.");
        }}
      />

      {/* Sub-navigation tabs */}
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div
          role="tablist"
          aria-label="State Migration Guide editor sections"
          className="flex w-max gap-1.5 sm:w-full sm:flex-wrap"
        >
          {SUB_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "min-h-[38px] shrink-0 rounded-[var(--radius)] border px-3 text-[0.72rem] font-bold uppercase tracking-[0.05em] transition-colors",
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-foreground/15 bg-muted/35 text-foreground/80 hover:border-accent/50 hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* HEADER & CTAS */}
      {activeTab === "header" && (
        <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-eyebrow" className={LABEL_CLASS}>
                Eyebrow Badge
              </label>
              <input
                id="guide-eyebrow"
                type="text"
                value={guide.eyebrow}
                onChange={(e) => patch({ eyebrow: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-title" className={LABEL_CLASS}>
                Main Heading
              </label>
              <input
                id="guide-title"
                type="text"
                value={guide.title}
                onChange={(e) => patch({ title: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="guide-subtitle" className={LABEL_CLASS}>
              Section Subtitle
            </label>
            <textarea
              id="guide-subtitle"
              rows={3}
              value={guide.subtitle}
              onChange={(e) => patch({ subtitle: e.target.value })}
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-foreground/10 pt-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-cta-primary-text" className={LABEL_CLASS}>
                Primary CTA Label
              </label>
              <input
                id="guide-cta-primary-text"
                type="text"
                value={guide.ctaPrimaryText}
                onChange={(e) => patch({ ctaPrimaryText: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-cta-primary-href" className={LABEL_CLASS}>
                Primary CTA Link
              </label>
              <input
                id="guide-cta-primary-href"
                type="text"
                value={guide.ctaPrimaryHref}
                onChange={(e) => patch({ ctaPrimaryHref: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-cta-secondary-text" className={LABEL_CLASS}>
                Secondary CTA Label
              </label>
              <input
                id="guide-cta-secondary-text"
                type="text"
                value={guide.ctaSecondaryText}
                onChange={(e) => patch({ ctaSecondaryText: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-cta-secondary-href" className={LABEL_CLASS}>
                Secondary CTA Link
              </label>
              <input
                id="guide-cta-secondary-href"
                type="text"
                value={guide.ctaSecondaryHref}
                onChange={(e) => patch({ ctaSecondaryHref: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>
        </div>
      )}

      {/* 01 PHASES */}
      {activeTab === "phases" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 md:grid-cols-[120px_1fr]">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-phases-label" className={LABEL_CLASS}>
                Number
              </label>
              <input
                id="guide-phases-label"
                type="text"
                value={guide.phasesLabel}
                onChange={(e) => patch({ phasesLabel: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-phases-title" className={LABEL_CLASS}>
                Subsection Title
              </label>
              <input
                id="guide-phases-title"
                type="text"
                value={guide.phasesTitle}
                onChange={(e) => patch({ phasesTitle: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-phase"),
                  phaseNumber: `Phase ${guide.phases.length + 1}`,
                  title: "New Phase",
                  subtitle: "Stage Focus",
                  description: "Describe what happens during this migration stage.",
                };
                patch({ phases: [...guide.phases, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Phase</span>
            </button>
          </div>

          {guide.phases.length === 0 ? (
            <CmsEmptyState title="No phases yet" description="Add migration phases to display the timeline." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.phases.map((phase, idx) => (
                <CmsCard
                  key={phase.id}
                  title={`${phase.phaseNumber} · ${phase.title}`}
                  subtitle={phase.subtitle}
                  expanded={expandedId === phase.id}
                  highlighted={focusItemId === phase.id}
                  onToggleExpand={() => toggleExpand(phase.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.phases.length - 1}
                  onMoveUp={() => patch({ phases: moveItem(guide.phases, idx, -1) })}
                  onMoveDown={() => patch({ phases: moveItem(guide.phases, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...phase, id: makeId("guide-phase"), title: `${phase.title} Copy` };
                    patch({ phases: [...guide.phases, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() => patch({ phases: guide.phases.filter((p) => p.id !== phase.id) })}
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`phase-num-${phase.id}`} className={LABEL_CLASS}>
                        Phase Tag
                      </label>
                      <input
                        id={`phase-num-${phase.id}`}
                        type="text"
                        value={phase.phaseNumber}
                        onChange={(e) =>
                          patch({
                            phases: guide.phases.map((p) =>
                              p.id === phase.id ? { ...p, phaseNumber: e.target.value } : p,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`phase-title-${phase.id}`} className={LABEL_CLASS}>
                        Title
                      </label>
                      <input
                        id={`phase-title-${phase.id}`}
                        type="text"
                        value={phase.title}
                        onChange={(e) =>
                          patch({
                            phases: guide.phases.map((p) =>
                              p.id === phase.id ? { ...p, title: e.target.value } : p,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`phase-sub-${phase.id}`} className={LABEL_CLASS}>
                        Subtitle
                      </label>
                      <input
                        id={`phase-sub-${phase.id}`}
                        type="text"
                        value={phase.subtitle}
                        onChange={(e) =>
                          patch({
                            phases: guide.phases.map((p) =>
                              p.id === phase.id ? { ...p, subtitle: e.target.value } : p,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`phase-desc-${phase.id}`} className={LABEL_CLASS}>
                      Description
                    </label>
                    <textarea
                      id={`phase-desc-${phase.id}`}
                      rows={3}
                      value={phase.description}
                      onChange={(e) =>
                        patch({
                          phases: guide.phases.map((p) =>
                            p.id === phase.id ? { ...p, description: e.target.value } : p,
                          ),
                        })
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 02 DEADLINES */}
      {activeTab === "deadlines" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 md:grid-cols-[120px_1fr]">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-deadlines-label" className={LABEL_CLASS}>
                Number
              </label>
              <input
                id="guide-deadlines-label"
                type="text"
                value={guide.deadlinesLabel}
                onChange={(e) => patch({ deadlinesLabel: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-deadlines-title" className={LABEL_CLASS}>
                Subsection Title
              </label>
              <input
                id="guide-deadlines-title"
                type="text"
                value={guide.deadlinesTitle}
                onChange={(e) => patch({ deadlinesTitle: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-deadline"),
                  value: "24",
                  unit: "Hours",
                  title: "New Deadline",
                  description: "Describe the timing rule or cooldown.",
                };
                patch({ deadlines: [...guide.deadlines, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Deadline</span>
            </button>
          </div>

          {guide.deadlines.length === 0 ? (
            <CmsEmptyState title="No deadlines yet" description="Add timing blocks for migration deadlines." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.deadlines.map((item, idx) => (
                <CmsCard
                  key={item.id}
                  title={`${item.value} ${item.unit} — ${item.title}`}
                  subtitle={item.description}
                  expanded={expandedId === item.id}
                  highlighted={focusItemId === item.id}
                  onToggleExpand={() => toggleExpand(item.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.deadlines.length - 1}
                  onMoveUp={() => patch({ deadlines: moveItem(guide.deadlines, idx, -1) })}
                  onMoveDown={() => patch({ deadlines: moveItem(guide.deadlines, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...item, id: makeId("guide-deadline"), title: `${item.title} Copy` };
                    patch({ deadlines: [...guide.deadlines, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() =>
                    patch({ deadlines: guide.deadlines.filter((d) => d.id !== item.id) })
                  }
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`dl-val-${item.id}`} className={LABEL_CLASS}>
                        Value
                      </label>
                      <input
                        id={`dl-val-${item.id}`}
                        type="text"
                        value={item.value}
                        onChange={(e) =>
                          patch({
                            deadlines: guide.deadlines.map((d) =>
                              d.id === item.id ? { ...d, value: e.target.value } : d,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`dl-unit-${item.id}`} className={LABEL_CLASS}>
                        Unit
                      </label>
                      <input
                        id={`dl-unit-${item.id}`}
                        type="text"
                        value={item.unit}
                        onChange={(e) =>
                          patch({
                            deadlines: guide.deadlines.map((d) =>
                              d.id === item.id ? { ...d, unit: e.target.value } : d,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`dl-title-${item.id}`} className={LABEL_CLASS}>
                        Label
                      </label>
                      <input
                        id={`dl-title-${item.id}`}
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          patch({
                            deadlines: guide.deadlines.map((d) =>
                              d.id === item.id ? { ...d, title: e.target.value } : d,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`dl-desc-${item.id}`} className={LABEL_CLASS}>
                      Description
                    </label>
                    <textarea
                      id={`dl-desc-${item.id}`}
                      rows={3}
                      value={item.description}
                      onChange={(e) =>
                        patch({
                          deadlines: guide.deadlines.map((d) =>
                            d.id === item.id ? { ...d, description: e.target.value } : d,
                          ),
                        })
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 03 REQUIREMENTS */}
      {activeTab === "requirements" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[120px_1fr]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-req-label" className={LABEL_CLASS}>
                  Number
                </label>
                <input
                  id="guide-req-label"
                  type="text"
                  value={guide.requirementsLabel}
                  onChange={(e) => patch({ requirementsLabel: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-req-title" className={LABEL_CLASS}>
                  Subsection Title
                </label>
                <input
                  id="guide-req-title"
                  type="text"
                  value={guide.requirementsTitle}
                  onChange={(e) => patch({ requirementsTitle: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-req-subtitle" className={LABEL_CLASS}>
                Subtitle
              </label>
              <input
                id="guide-req-subtitle"
                type="text"
                value={guide.requirementsSubtitle}
                onChange={(e) => patch({ requirementsSubtitle: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-req"),
                  title: "New Requirement",
                  detail: "Explain what players must confirm before migrating.",
                };
                patch({ requirements: [...guide.requirements, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Requirement</span>
            </button>
          </div>

          {guide.requirements.length === 0 ? (
            <CmsEmptyState title="No requirements yet" description="Add checklist items players need before transferring." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.requirements.map((req, idx) => (
                <CmsCard
                  key={req.id}
                  title={req.title}
                  subtitle={req.detail}
                  expanded={expandedId === req.id}
                  highlighted={focusItemId === req.id}
                  onToggleExpand={() => toggleExpand(req.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.requirements.length - 1}
                  onMoveUp={() => patch({ requirements: moveItem(guide.requirements, idx, -1) })}
                  onMoveDown={() => patch({ requirements: moveItem(guide.requirements, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...req, id: makeId("guide-req"), title: `${req.title} Copy` };
                    patch({ requirements: [...guide.requirements, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() =>
                    patch({ requirements: guide.requirements.filter((r) => r.id !== req.id) })
                  }
                >
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`req-title-${req.id}`} className={LABEL_CLASS}>
                      Requirement Title
                    </label>
                    <input
                      id={`req-title-${req.id}`}
                      type="text"
                      value={req.title}
                      onChange={(e) =>
                        patch({
                          requirements: guide.requirements.map((r) =>
                            r.id === req.id ? { ...r, title: e.target.value } : r,
                          ),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`req-detail-${req.id}`} className={LABEL_CLASS}>
                      Details
                    </label>
                    <textarea
                      id={`req-detail-${req.id}`}
                      rows={2}
                      value={req.detail}
                      onChange={(e) =>
                        patch({
                          requirements: guide.requirements.map((r) =>
                            r.id === req.id ? { ...r, detail: e.target.value } : r,
                          ),
                        })
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 04 AFTER ARRIVAL */}
      {activeTab === "arrival" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4 md:grid-cols-[120px_1fr]">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-arrival-label" className={LABEL_CLASS}>
                Number
              </label>
              <input
                id="guide-arrival-label"
                type="text"
                value={guide.arrivalLabel}
                onChange={(e) => patch({ arrivalLabel: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-arrival-title" className={LABEL_CLASS}>
                Subsection Title
              </label>
              <input
                id="guide-arrival-title"
                type="text"
                value={guide.arrivalTitle}
                onChange={(e) => patch({ arrivalTitle: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-arrival"),
                  category: "Event",
                  title: "New Card",
                  description: "Explain what happens right after arrival.",
                };
                patch({ arrivalCards: [...guide.arrivalCards, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Arrival Card</span>
            </button>
          </div>

          {guide.arrivalCards.length === 0 ? (
            <CmsEmptyState title="No arrival cards yet" description="Add information cards for post-arrival effects." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.arrivalCards.map((card, idx) => (
                <CmsCard
                  key={card.id}
                  title={card.title}
                  subtitle={`${card.category} · ${card.description}`}
                  expanded={expandedId === card.id}
                  highlighted={focusItemId === card.id}
                  onToggleExpand={() => toggleExpand(card.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.arrivalCards.length - 1}
                  onMoveUp={() => patch({ arrivalCards: moveItem(guide.arrivalCards, idx, -1) })}
                  onMoveDown={() => patch({ arrivalCards: moveItem(guide.arrivalCards, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...card, id: makeId("guide-arrival"), title: `${card.title} Copy` };
                    patch({ arrivalCards: [...guide.arrivalCards, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() =>
                    patch({ arrivalCards: guide.arrivalCards.filter((a) => a.id !== card.id) })
                  }
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`arr-cat-${card.id}`} className={LABEL_CLASS}>
                        Category Tag
                      </label>
                      <input
                        id={`arr-cat-${card.id}`}
                        type="text"
                        value={card.category}
                        onChange={(e) =>
                          patch({
                            arrivalCards: guide.arrivalCards.map((a) =>
                              a.id === card.id ? { ...a, category: e.target.value } : a,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`arr-title-${card.id}`} className={LABEL_CLASS}>
                        Card Title
                      </label>
                      <input
                        id={`arr-title-${card.id}`}
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          patch({
                            arrivalCards: guide.arrivalCards.map((a) =>
                              a.id === card.id ? { ...a, title: e.target.value } : a,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`arr-desc-${card.id}`} className={LABEL_CLASS}>
                      Description
                    </label>
                    <textarea
                      id={`arr-desc-${card.id}`}
                      rows={3}
                      value={card.description}
                      onChange={(e) =>
                        patch({
                          arrivalCards: guide.arrivalCards.map((a) =>
                            a.id === card.id ? { ...a, description: e.target.value } : a,
                          ),
                        })
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 05 MIGRATION FAQ */}
      {activeTab === "faq" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[120px_1fr]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-faq-label" className={LABEL_CLASS}>
                  Number
                </label>
                <input
                  id="guide-faq-label"
                  type="text"
                  value={guide.faqLabel}
                  onChange={(e) => patch({ faqLabel: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-faq-title" className={LABEL_CLASS}>
                  Subsection Title
                </label>
                <input
                  id="guide-faq-title"
                  type="text"
                  value={guide.faqTitle}
                  onChange={(e) => patch({ faqTitle: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-faq-subtitle" className={LABEL_CLASS}>
                Subtitle
              </label>
              <textarea
                id="guide-faq-subtitle"
                rows={2}
                value={guide.faqSubtitle}
                onChange={(e) => patch({ faqSubtitle: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-faq"),
                  question: "New Migration Question",
                  answer: "Write a clear answer for migrating commanders.",
                };
                patch({ faqItems: [...guide.faqItems, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Question</span>
            </button>
          </div>

          {guide.faqItems.length === 0 ? (
            <CmsEmptyState title="No FAQ items yet" description="Add expandable questions for the Migration Guide." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.faqItems.map((item, idx) => (
                <CmsCard
                  key={item.id}
                  title={item.question}
                  subtitle={item.answer}
                  expanded={expandedId === item.id}
                  highlighted={focusItemId === item.id}
                  onToggleExpand={() => toggleExpand(item.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.faqItems.length - 1}
                  onMoveUp={() => patch({ faqItems: moveItem(guide.faqItems, idx, -1) })}
                  onMoveDown={() => patch({ faqItems: moveItem(guide.faqItems, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...item, id: makeId("guide-faq"), question: `${item.question} (Copy)` };
                    patch({ faqItems: [...guide.faqItems, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() => patch({ faqItems: guide.faqItems.filter((f) => f.id !== item.id) })}
                >
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`gfaq-q-${item.id}`} className={LABEL_CLASS}>
                      Question
                    </label>
                    <input
                      id={`gfaq-q-${item.id}`}
                      type="text"
                      value={item.question}
                      onChange={(e) =>
                        patch({
                          faqItems: guide.faqItems.map((f) =>
                            f.id === item.id ? { ...f, question: e.target.value } : f,
                          ),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`gfaq-a-${item.id}`} className={LABEL_CLASS}>
                      Answer
                    </label>
                    <textarea
                      id={`gfaq-a-${item.id}`}
                      rows={4}
                      value={item.answer}
                      onChange={(e) =>
                        patch({
                          faqItems: guide.faqItems.map((f) =>
                            f.id === item.id ? { ...f, answer: e.target.value } : f,
                          ),
                        })
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 06 HISTORICAL TIER REFERENCE */}
      {activeTab === "tiers" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/15 bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[120px_1fr_1fr]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-tier-label" className={LABEL_CLASS}>
                  Number
                </label>
                <input
                  id="guide-tier-label"
                  type="text"
                  value={guide.tierTableLabel}
                  onChange={(e) => patch({ tierTableLabel: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-tier-title" className={LABEL_CLASS}>
                  Table Title
                </label>
                <input
                  id="guide-tier-title"
                  type="text"
                  value={guide.tierTableTitle}
                  onChange={(e) => patch({ tierTableTitle: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-tier-badge" className={LABEL_CLASS}>
                  Season / Era Badge
                </label>
                <input
                  id="guide-tier-badge"
                  type="text"
                  value={guide.tierTableEraBadge}
                  onChange={(e) => patch({ tierTableEraBadge: e.target.value })}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-col-tier" className={LABEL_CLASS}>
                  Column 1 Heading
                </label>
                <input
                  id="guide-col-tier"
                  type="text"
                  value={guide.tierTableColumns.tier}
                  onChange={(e) =>
                    patch({
                      tierTableColumns: { ...guide.tierTableColumns, tier: e.target.value },
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-col-score" className={LABEL_CLASS}>
                  Column 2 Heading
                </label>
                <input
                  id="guide-col-score"
                  type="text"
                  value={guide.tierTableColumns.score}
                  onChange={(e) =>
                    patch({
                      tierTableColumns: { ...guide.tierTableColumns, score: e.target.value },
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="guide-col-passes" className={LABEL_CLASS}>
                  Column 3 Heading
                </label>
                <input
                  id="guide-col-passes"
                  type="text"
                  value={guide.tierTableColumns.passes}
                  onChange={(e) =>
                    patch({
                      tierTableColumns: { ...guide.tierTableColumns, passes: e.target.value },
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="guide-tier-disclaimer" className={LABEL_CLASS}>
                Disclaimer Notice
              </label>
              <textarea
                id="guide-tier-disclaimer"
                rows={2}
                value={guide.tierTableDisclaimer}
                onChange={(e) => patch({ tierTableDisclaimer: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem = {
                  id: makeId("guide-tier"),
                  tier: "New Tier",
                  scoreRange: "TBD",
                  passes: "10",
                  note: "",
                  highlighted: false,
                };
                patch({ tierRows: [...guide.tierRows, newItem] });
                setExpandedId(newItem.id);
              }}
              className="btn-primary min-h-[40px] px-3.5 text-[0.74rem]"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Add Tier Row</span>
            </button>
          </div>

          {guide.tierRows.length === 0 ? (
            <CmsEmptyState title="No tier rows yet" description="Add rows to display thresholds and pass costs." />
          ) : (
            <div className="flex flex-col gap-3">
              {guide.tierRows.map((row, idx) => (
                <CmsCard
                  key={row.id}
                  title={`${row.tier} · ${row.passes} Passes`}
                  subtitle={`${row.scoreRange}${row.note ? ` · ${row.note}` : ""}`}
                  tone={row.highlighted ? "accent" : "default"}
                  badges={
                    row.highlighted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-accent">
                        <Star className="size-2.5" aria-hidden="true" />
                        Highlighted
                      </span>
                    ) : undefined
                  }
                  expanded={expandedId === row.id}
                  highlighted={focusItemId === row.id}
                  onToggleExpand={() => toggleExpand(row.id)}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < guide.tierRows.length - 1}
                  onMoveUp={() => patch({ tierRows: moveItem(guide.tierRows, idx, -1) })}
                  onMoveDown={() => patch({ tierRows: moveItem(guide.tierRows, idx, 1) })}
                  onDuplicate={() => {
                    const copy = { ...row, id: makeId("guide-tier"), tier: `${row.tier} Copy` };
                    patch({ tierRows: [...guide.tierRows, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() => patch({ tierRows: guide.tierRows.filter((t) => t.id !== row.id) })}
                >
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`gtier-name-${row.id}`} className={LABEL_CLASS}>
                        Tier Name
                      </label>
                      <input
                        id={`gtier-name-${row.id}`}
                        type="text"
                        value={row.tier}
                        onChange={(e) =>
                          patch({
                            tierRows: guide.tierRows.map((t) =>
                              t.id === row.id ? { ...t, tier: e.target.value } : t,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`gtier-score-${row.id}`} className={LABEL_CLASS}>
                        Score Threshold
                      </label>
                      <input
                        id={`gtier-score-${row.id}`}
                        type="text"
                        value={row.scoreRange}
                        onChange={(e) =>
                          patch({
                            tierRows: guide.tierRows.map((t) =>
                              t.id === row.id ? { ...t, scoreRange: e.target.value } : t,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`gtier-passes-${row.id}`} className={LABEL_CLASS}>
                        Pass Cost
                      </label>
                      <input
                        id={`gtier-passes-${row.id}`}
                        type="text"
                        value={row.passes}
                        onChange={(e) =>
                          patch({
                            tierRows: guide.tierRows.map((t) =>
                              t.id === row.id ? { ...t, passes: e.target.value } : t,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 md:flex-row md:items-end">
                    <div className="flex flex-1 flex-col gap-1.5">
                      <label htmlFor={`gtier-note-${row.id}`} className={LABEL_CLASS}>
                        Short Note (Optional)
                      </label>
                      <input
                        id={`gtier-note-${row.id}`}
                        type="text"
                        value={row.note ?? ""}
                        onChange={(e) =>
                          patch({
                            tierRows: guide.tierRows.map((t) =>
                              t.id === row.id ? { ...t, note: e.target.value } : t,
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(row.highlighted)}
                      onClick={() =>
                        patch({
                          tierRows: guide.tierRows.map((t) =>
                            t.id === row.id ? { ...t, highlighted: !t.highlighted } : t,
                          ),
                        })
                      }
                      className={cn(
                        "min-h-[42px] shrink-0 rounded-[var(--radius)] border px-4 text-[0.72rem] font-bold uppercase tracking-[0.05em] transition-colors",
                        row.highlighted
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-foreground/20 bg-background text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {row.highlighted ? "Highlighted" : "Highlight Row"}
                    </button>
                  </div>
                </CmsCard>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
