import Hls from "hls.js";

const HLS_MIME = "application/vnd.apple.mpegurl";

/**
 * Shared hls.js playback for the video and audio players.
 * The host component must render a <video>/<audio> with ref="media"
 * and accept a `src` prop (an .m3u8 URL).
 *
 * Written for the Kirby 4/5 Panel (Vue 2.7): cleanup runs in
 * `beforeDestroy`, which Vue 3 renamed to `beforeUnmount`.
 */
export default {
  props: {
    src: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      state: {
        loaded: false,
        playback: "idle",
        muted: false,
      },
      hls: null,
    };
  },
  computed: {
    showOverlay() {
      return ["idle", "paused", "ended"].includes(this.state.playback);
    },
  },
  watch: {
    // The block can switch to another file while the preview stays mounted
    src() {
      this.load();
    },
  },
  mounted() {
    this.load();
  },
  beforeDestroy() {
    this.destroy();
  },
  methods: {
    load() {
      this.destroy();

      const media = this.$refs.media;
      if (!media || !this.src) {
        return;
      }

      if (Hls.isSupported()) {
        this.hls = new Hls();
        this.hls.on(Hls.Events.MEDIA_ATTACHED, this.onLoad);
        this.hls.on(Hls.Events.ERROR, this.onHlsError);
        this.hls.loadSource(this.src);
        this.hls.attachMedia(media);
        return;
      }

      // Safari plays HLS natively; anything else cannot play the stream
      if (typeof media.canPlayType === "function" && media.canPlayType(HLS_MIME)) {
        media.src = this.src;
        media.load();
        this.state.loaded = true;
        return;
      }

      console.warn("kirby-mux: this browser cannot play HLS streams");
    },
    destroy() {
      if (!this.hls) {
        return;
      }
      try {
        this.hls.detachMedia();
        this.hls.destroy();
      } catch (error) {
        console.warn("kirby-mux: failed to destroy hls.js instance", error);
      }
      this.hls = null;
      this.state.loaded = false;
      this.state.playback = "idle";
    },
    onHlsError(event, data) {
      if (!data || !data.fatal) {
        return;
      }
      console.error("kirby-mux: fatal HLS error", data.type, data.details);
      this.destroy();
    },
    play() {
      const media = this.$refs.media;
      if (!media) {
        return;
      }
      const playPromise = media.play();
      // Older browsers return undefined instead of a promise
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => this.pause());
      }
    },
    pause() {
      if (this.$refs.media) {
        this.$refs.media.pause();
      }
    },
    togglePlayback() {
      if (this.state.playback === "playing") {
        this.pause();
      } else {
        this.play();
      }
    },
    onLoad() {
      this.state.loaded = true;
    },
    onPlay() {
      this.state.playback = "playing";
    },
    onPause() {
      this.state.playback = "paused";
    },
    onEnded() {
      this.state.playback = "ended";
    },
  },
};
