
"use client";

import ModuleControlButtons from "./ModuleControlButtons";
import Lesson from "./Lesson";
import type { CourseModule } from "../../../store/modulesStore";

export default function Module({
  module,
  canEdit,
  onUpdate,
  onRemove,
}: {
  module: CourseModule;
  canEdit: boolean;
  onUpdate: (module: Pick<CourseModule, "_id" | "name">) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {

  return (
    <li className="wd-module mb-5 overflow-hidden border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        {canEdit && module.editing ? (
          <input
            className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
            defaultValue={module.name}
            aria-label="Module name"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const name = e.currentTarget.value.trim();
                if (name) void onUpdate({ _id: module._id, name });
              }
            }}
          />
        ) : (
          <span>{module.name}</span>
        )}

        {canEdit && <ModuleControlButtons moduleId={module._id} onRemove={onRemove} />}
      </div>

      <ul className="wd-lessons m-0 list-none p-0">
        {module.lessons?.map((lesson) => (
          <Lesson key={lesson._id} title={lesson.name} />
        ))}
      </ul>
    </li>
  );
}
