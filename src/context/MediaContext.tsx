import React, { createContext, useContext, useEffect, useState } from 'react';
import { BrandImageKey } from '../config/business';

type MediaMap = Record<string, boolean>;

interface MediaContextValue {
  available: MediaMap;
  loaded: boolean;
}

const MediaContext = createContext<MediaContextValue>({
  available: {},
  loaded: false,
});

export function MediaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MediaContextValue>({
    available: {},
    loaded: false,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/media-status')
      .then((res) => (res.ok ? res.json() : { available: {} }))
      .then((data) => {
        if (active) {
          setState({
            available: data?.available ?? {},
            loaded: true,
          });
        }
      })
      .catch(() => {
        if (active) {
          setState({ available: {}, loaded: true });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return <MediaContext.Provider value={state}>{children}</MediaContext.Provider>;
}

export function useBrandMedia(imageKey: BrandImageKey) {
  const { available, loaded } = useContext(MediaContext);
  const filename = `${imageKey}.jpg`;
  return {
    exists: Boolean(available[filename]),
    checked: loaded,
    src: `/images/${filename}`,
    filename,
  };
}
