"use client"

import * as React from "react"

export function useToast() {
  const toast = React.useCallback(({ title, description, variant }: any) => {
    console.log(`Toast: ${title} - ${description} (${variant})`);
  }, []);

  return { toast };
}
