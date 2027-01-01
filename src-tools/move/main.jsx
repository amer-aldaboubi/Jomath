/* يضع الرسمة المتحركة في صفحة الدرس: mount(العنصر، رمز الدرس). تبدأ عندما يقترب الطالب منها، وتُغلق عند ترك الصفحة. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import Lab from './Lab';
import { LAB_OF } from './labs';
let root = null;
export function unmount() { if (root) { root.unmount(); root = null; } }
export function mount(el, key) { unmount(); if (!LAB_OF[key]) return; root = createRoot(el); root.render(<Lab name={LAB_OF[key]} />); }
