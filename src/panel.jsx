import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Stack, Badge } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  useEffect(() => {
    invoke('getTriage').then(setData).catch((e) => setData({ error: String(e) }));
  }, []);
  if (!data) return <Text>Scoring this issue…</Text>;
  if (data.error) return <Text>TriageLens: {data.error}</Text>;
  return (
    <Stack space="space.100">
      <Text>
        <Badge appearance={data.band === 'CRITICAL' || data.band === 'HIGH' ? 'removed' : 'primary'}>
          {data.band} · {data.score}/100
        </Badge>
      </Text>
      <Text>{data.nextAction}</Text>
      {data.reasons.map((r) => (
        <Text key={r}>• {r}</Text>
      ))}
      <Text>Same engine is exposed to agents via the TriageLens MCP server (rovo:mcp).</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
