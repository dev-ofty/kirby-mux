<template>
  <div class="audio-player">
    <transition name="fade">
      <div
        v-if="showOverlay"
        class="overlay"
        @click="togglePlayback"
      >
      </div>
    </transition>
    <audio
      controls
      ref="media"
      class="player-audio k-block-type-audio-element"
      :loop="false"
      :muted="state.muted"
      preload="auto"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @click="togglePlayback"
    />
  </div>
</template>

<script>
import hlsMedia from "../mixins/hls-media.js";

export default {
  name: "AudioPlayer",
  mixins: [hlsMedia],
};
</script>

<style lang="postcss">
.audio-player {
  position: relative;
  display: flex;
}
audio {
  width: 100%;
  cursor: pointer;
}
</style>
