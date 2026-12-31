// Two or more visible videos make Chrome drop the whole page to 30 fps, so scrolling and hover feel laggy.
// Each clip is drawn on a canvas instead, with its video kept transparent underneath.
export function paintClip(video) {
  if (!video.requestVideoFrameCallback) return;
  const canvas = document.createElement("canvas");
  canvas.className = "clip-paint";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d", { alpha: false });
  const paint = () => {
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    ctx.drawImage(video, 0, 0);
    // the video stays visible until its first frame is on the canvas, so its poster still shows
    if (!canvas.isConnected) {
      canvas.style.cssText = video.style.cssText;
      video.after(canvas);
      video.classList.add("painted");
    }
    video.requestVideoFrameCallback(paint);
  };
  video.requestVideoFrameCallback(paint);
}
