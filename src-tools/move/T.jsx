/* نص عربي فيه رياضيات بين علامتي $. الموقع يحمّل KaTeX قبل هذا الملف. علامة الترقيم بعد الرياضيات تبقى معها على السطر نفسه. */
import React from 'react';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const one = (x) => { try { return `<span class="tx">${window.katex.renderToString(x, { throwOnError: false })}</span>`; } catch (e) { return `<bdi dir="ltr">${esc(x)}</bdi>`; } };
const html = (t) => String(t).split(/(\$[^$]+\$[.،:؛؟)]*)/).map((p) => { const m = /^\$([^$]+)\$(.*)$/.exec(p); return !m ? esc(p) : m[2] && m[1].length < 24 ? `<span class="wnb">${one(m[1])}${m[2]}</span>` : one(m[1]) + m[2]; }).join('');
export const T = ({ t, style }) => <span style={style} dangerouslySetInnerHTML={{ __html: html(t) }} />;
