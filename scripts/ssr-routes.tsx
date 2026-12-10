// Server-side render entry for scripts/prerender-routes.mjs.
// Renders the real React pages for /tourism and /academy (and the academy course
// deep links) to static HTML at build time, so crawlers, AI search and link
// previews get the page's own content without running JavaScript.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import TourismPage from '../components/TourismPage';
import AcademyPage from '../components/AcademyPage';
import { ACADEMY_COURSES } from '../constants';

const noop = () => {};

export const COURSES = ACADEMY_COURSES;

export function renderTourism(lang: 'sq' | 'en') {
  return renderToStaticMarkup(
    <TourismPage onBack={noop} lang={lang} onOpenGuide={noop} onOpenMaterials={noop} />
  );
}

export function renderAcademy(lang: 'sq' | 'en', courseId?: string) {
  return renderToStaticMarkup(
    <AcademyPage
      onBack={noop}
      lang={lang}
      onOpenMaterials={noop}
      initialCourseId={courseId}
      onNavigateCourse={noop}
      onOpenPortal={noop}
      active={true}
    />
  );
}
