import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "রোবোপথ — শূন্য থেকে বিশ্বমানের রোবট",
    short_name: "রোবোপথ",
    description:
      "সিমুলেটর-ফার্স্ট রোবটিক্স শেখার অ্যাপ: সেন্সর, কোড, কন্ট্রোল, ROS 2 আর AI।",
    start_url: "/",
    display: "standalone",
    background_color: "#070b11",
    theme_color: "#070b11",
    lang: "bn",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
