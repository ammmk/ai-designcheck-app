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
            // Optimize: Limit resolution to max 1280px width to reduce processing time
            const maxWidth = 1280;
            const scale = Math.min(1, maxWidth / video.videoWidth);
            canvas.width = video.videoWidth * scale;
            canvas.height = video.videoHeight * scale;

            const duration = video.duration;
            // Extract only 1 frame at 50% to reduce processing time
            const timePoints = [duration * 0.5];

            try {
                for (const time of timePoints) {
                    await seekToTime(video, time);
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    // Lower quality to 0.6 to reduce data size and upload time
                    frames.push(canvas.toDataURL('image/jpeg', 0.6));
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
