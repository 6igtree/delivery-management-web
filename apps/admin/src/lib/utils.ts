import { createCn } from "cn/config";

// The merger reads an unknown `text-13` as a color and drops it next to
// `text-muted-foreground`. These lists mirror the scales in index.css.
export const cn = createCn({
  extend: {
    theme: {
      text: ["11", "12", "13", "14", "16", "20", "24"],
      shadow: ["control", "pop", "modal"],
    },
  },
});
