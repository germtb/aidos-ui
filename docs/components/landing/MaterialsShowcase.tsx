import React from "react";

import { Card, Row, TextPairing } from "../../../src";

export function MaterialsShowcase() {
  return (
    <Row gap="large" align="stretch" wrap>
      <Card grow basis={320} material="gradient">
        <TextPairing
          headline="Gradient"
          body="Subtle atmospheric wash; customize via --material-gradient"
          headlineBold
        />
      </Card>
      <Card grow basis={320} material="glass">
        <TextPairing
          headline="Glass"
          body="Translucent surface with refractive edges"
          headlineBold
        />
      </Card>
    </Row>
  );
}
