import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  focusKeyword: string;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ title, description, focusKeyword }) => {
  useEffect(() => {
    document.title = title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    let metaKw = document.querySelector('meta[name="keywords"]');
    if (!metaKw) {
      metaKw = document.createElement('meta');
      metaKw.setAttribute('name', 'keywords');
      document.head.appendChild(metaKw);
    }
    metaKw.setAttribute('content', focusKeyword);
    document.documentElement.setAttribute('data-focus-keyword', focusKeyword);
  }, [title, description, focusKeyword]);

  return null;
};
