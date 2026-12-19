import { renderIcon } from "@/lib/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Browser tab icon: the gold mark on navy. */
export default function Icon() {
  return renderIcon(64);
}
