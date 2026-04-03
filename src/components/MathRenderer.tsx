import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      const imgRegex = /(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp|svg)(\?.*)?)/gi;
      let processedText = content;

      // Handle images
      processedText = processedText.replace(imgRegex, (url) => {
        return `<div class="flex justify-center w-full my-4">
                  <div class="w-full max-w-[240px] sm:max-w-[320px] md:max-w-[450px] lg:max-w-[550px] aspect-square bg-slate-100 dark:bg-slate-700 rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-600 shadow-inner">
                    <img src="${url}" class="w-full h-full object-contain" referrerPolicy="no-referrer">
                  </div>
                </div>`;
      });

      // Handle KaTeX
      const rendered = processedText
        .replace(/\$\$(.*?)\$\$/g, (_, math) => `<div class="math-highlight">${katex.renderToString(math, { displayMode: true, throwOnError: false })}</div>`)
        .replace(/\$(.*?)\$/g, (_, math) => `<span class="math-highlight">${katex.renderToString(math, { displayMode: false, throwOnError: false })}</span>`);

      containerRef.current.innerHTML = rendered;
    }
  }, [content]);

  return <div ref={containerRef} className={className} />;
};
