import React from 'react';
import { IMG_BASE_BACKDROP } from './seed';

export const OASIS_BG_URL = IMG_BASE_BACKDROP;

interface BackgroundLayerProps {
  imageUrl?: string;
  clearVeil?: boolean;
  fitToScreen?: boolean;
}

export function BackgroundLayer({
  imageUrl = OASIS_BG_URL,
  clearVeil = false,
  fitToScreen = false,
}: BackgroundLayerProps) {
  return (
    <div aria-hidden="true" dir="ltr" className="atmosphere">
      <img
        src={imageUrl}
        alt=""
        className={fitToScreen ? 'atmosphere-img-fit' : 'atmosphere-img'}
        referrerPolicy="no-referrer"
      />
      <div className={clearVeil ? 'atmosphere-veil-welcome' : 'atmosphere-veil'} />
      <div className="sun" />
    </div>
  );
}
