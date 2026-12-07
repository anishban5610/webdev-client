"use client";

import { createContext, useContext } from "react";

export const CourseEditingContext = createContext(false);
export const useCanEditCourse = () => useContext(CourseEditingContext);
