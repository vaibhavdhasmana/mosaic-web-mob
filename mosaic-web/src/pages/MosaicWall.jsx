import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useMosaicWall from '../hooks/useMosaicWall';
import MosaicGrid from '../components/MosaicGrid';
import StatusBar from '../components/StatusBar';
import FlyingTile from '../components/FlyingTile';

export default function MosaicWall() {
  const { eventId } = useParams();
  const { config, tiles, connected, error, latestTile, addTileNow } = useMosaicWall(eventId);
  const [flyingTiles, setFlyingTiles] = useState([]);

  // Each new latestTile spawns a flying overlay
  useEffect(() => {
    if (!latestTile) return;
    const key = `${latestTile.cellId}-${Date.now()}`;
    setFlyingTiles((prev) => [...prev, { key, ...latestTile }]);
  }, [latestTile]);

  const handleLanded = useCallback((key, tile) => {
    addTileNow(tile);
    setFlyingTiles((prev) => prev.filter((ft) => ft.key !== key));
  }, [addTileNow]);

  if (error) {
    return (
      <div className="centered">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <p>
          Make sure the backend is running and the event{' '}
          <code>{eventId}</code> has been created.
        </p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="centered">
        <h2>Loading mosaic…</h2>
      </div>
    );
  }

  const total = config.rows * config.cols;

  return (
    <div className="mosaic-page">
      <StatusBar
        connected={connected}
        filled={tiles.size}
        total={total}
        latestTile={latestTile}
      />

      <div className="grid-wrapper">
        <MosaicGrid config={config} tiles={tiles} />
      </div>

      {flyingTiles.map((ft) => (
        <FlyingTile
          key={ft.key}
          cellId={ft.cellId}
          imageUrl={ft.imageUrl}
          onLanded={() => handleLanded(ft.key, ft)}
        />
      ))}
    </div>
  );
}
