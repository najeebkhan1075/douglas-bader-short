import React from "react";
import { Composition } from "remotion";
import { BaderShort, BADER_FRAMES } from "./videos/bader/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BaderShort" component={BaderShort} durationInFrames={BADER_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
