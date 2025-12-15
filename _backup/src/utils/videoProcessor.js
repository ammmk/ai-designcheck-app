export const extractFrames = async (videoFile) => {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const frames = [];
        const url = URL.createObjectURL(videoFile);

        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.crossOrigin = 'anonymous';

        video.onloadedmetadata = async () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            const duration = video.duration;
            // Extract at 0s, 50%, and near end (90% to avoid black frames at very end)
            const timePoints = [0, duration * 0.5, duration * 0.9];

            try {
                for (const time of timePoints) {
                    await seekToTime(video, time);
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    // Get base64 string (remove data:image/jpeg;base64, prefix if needed by API, but usually we keep it or handle it later)
                    // Here we return the full data URL
                    frames.push(canvas.toDataURL('image/jpeg', 0.8));
                }
                URL.revokeObjectURL(url);
                resolve(frames);
            } catch (err) {
                URL.revokeObjectURL(url);
                reject(err);
            }
        };

        video.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Error loading video'));
        };
    });
};

const seekToTime = (video, time) => {
    return new Promise((resolve) => {
        video.currentTime = time;
        video.onseeked = () => resolve();
    });
};
