/** Intrinsic sizes of the images in public/, so pages reserve space and nothing shifts while they load. */
export const IMAGE_SIZE: Record<string, [number, number]> = {
  "/aegisflow-ablation.webp": [1280, 720],
  "/aegisflow-hmm-timeline.webp": [1280, 720],
  "/aegisflow-invariants-terminal.webp": [1280, 720],
  "/aegisflow-preview.webp": [1280, 720],
  "/aegisflow-telemetry-audit.webp": [1280, 720],
  "/ayush-agarwal.webp": [400, 400],
  "/carrel-preview.webp": [1280, 762],
  "/carrel-roles.webp": [1280, 762],
  "/chronosync-heatmap.webp": [1280, 720],
  "/chronosync-monitors.webp": [1280, 720],
  "/chronosync-picker.webp": [1280, 720],
  "/chronosync-preview.webp": [1280, 720],
  "/chronosync-price-chart.webp": [1280, 720],
  "/portfolio-preview.webp": [1024, 520],
  "/vcentre-briefs-view.webp": [1024, 515],
  "/vcentre-preview.webp": [1024, 466],
  "/veltrix-logs-view.webp": [1024, 499],
  "/veltrix-preview.webp": [1024, 498],
  "/vurlo-admin.webp": [1024, 534],
  "/vurlo-checkout-view.webp": [1024, 534],
  "/vurlo-orders.webp": [1024, 534],
  "/vurlo-preview.webp": [1024, 553],
  "/vurlo-quickview.webp": [1024, 524],
  "/vurlo-shop.webp": [1024, 533],
};

export const imageSize = (src: string): [number, number] => IMAGE_SIZE[src.split("?")[0]] ?? [1280, 720];
