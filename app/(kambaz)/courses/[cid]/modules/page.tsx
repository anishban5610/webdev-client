
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Module from "./Module";
import { useCanEditCourse } from "../CourseEditingContext";
import ModulesControls from "./ModulesControls";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams();
  const canEdit = useCanEditCourse();
  const courseId = typeof cid === "string" ? cid : "";

  const modules = useModulesStore((state) => state.modules);

  const loadedCourseId = useModulesStore((state) => state.courseId);
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    setModules("", []);
    client.findModulesForCourse(courseId).then(
      (modules) => {
        if (!active) return;
        setModules(courseId, modules);
        setError("");
      },
      () => { if (active) setError("Unable to load modules"); }
    );
    return () => { active = false; };
  }, [courseId, setModules]);

  async function onAddModule(name: string) {
    addModule(await client.createModuleForCourse(courseId, { name }));
  }

  async function onRemoveModule(id: string) {
    setError("");
    try {
      await client.deleteModule(id);
      deleteModule(id);
    } catch {
      setError("Unable to delete module");
    }
  }

  async function onUpdateModule(module: Pick<CourseModule, "_id" | "name">) {
    setError("");
    try {
      updateModule(await client.updateModule(module));
    } catch {
      setError("Unable to update module");
    }
  }

  return (
    <div>
      {canEdit && <ModulesControls key={courseId} onAddModule={onAddModule} disabled={loadedCourseId !== courseId} />}
      {error && <p role="alert" className="text-red-800">{error}</p>}

      <ul id="wd-modules" className="m-0 list-none p-0">
        {loadedCourseId === courseId && modules.map((module) => (
          <Module key={module._id} module={module} canEdit={canEdit} onUpdate={onUpdateModule} onRemove={onRemoveModule} />
        ))}
      </ul>
    </div>
  );
}
