import { useEffect } from "react";

export function SacredStaticFallback({ htmlPath }: { htmlPath: string }) {
  useEffect(() => {
    const next = `${htmlPath}${window.location.search}${window.location.hash}`;
    window.location.replace(next);
  }, [htmlPath]);

  return null;
}
