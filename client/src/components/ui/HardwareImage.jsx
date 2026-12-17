import React, { useState, useEffect } from 'react';
import { getCategoryName, getCategoryStudioImage, resolveHardwareImage } from '../../utils/productMedia';

export default function HardwareImage({
  product,
  category,
  alt,
  className = '',
  loading = 'lazy',
  preferStudio = false,
}) {
  const target = product || { category };
  const initialSrc = resolveHardwareImage(target, { preferStudio });
  const fallbackSrc = getCategoryStudioImage(getCategoryName(target));
  const [src, setSrc] = useState(initialSrc);

  useEffect(() => {
    setSrc(resolveHardwareImage(target, { preferStudio }));
  }, [product?.id, product?.imageUrl, category, preferStudio]);

  return (
    <img
      src={src}
      alt={alt || product?.name || getCategoryName(target)}
      className={className}
      loading={loading}
      onError={() => {
        if (src !== fallbackSrc) {
          setSrc(fallbackSrc);
        }
      }}
    />
  );
}
