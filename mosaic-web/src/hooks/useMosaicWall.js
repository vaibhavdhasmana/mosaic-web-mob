import { useCallback, useEffect, useRef, useState } from 'react';
import { getEventConfig, getWallState } from '../services/api';
import { getSocket } from '../services/socket';

export default function useMosaicWall(eventId) {
  const [config, setConfig] = useState(null);
  const [tiles, setTiles] = useState(new Map());
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const [latestTile, setLatestTile] = useState(null);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;

  // Called by MosaicWall after the fly animation lands on the cell
  const addTileNow = useCallback((data) => {
    setTiles((prev) => {
      const next = new Map(prev);
      next.set(data.cellId, {
        row: data.row,
        col: data.col,
        imageUrl: data.imageUrl,
        name: data.name,
        isNew: true,
      });
      return next;
    });
    setTimeout(() => {
      setTiles((prev) => {
        const existing = prev.get(data.cellId);
        if (!existing || !existing.isNew) return prev;
        const next = new Map(prev);
        next.set(data.cellId, { ...existing, isNew: false });
        return next;
      });
    }, 1500);
  }, []);

  useEffect(() => {
    if (!eventId) return;

    let cancelled = false;

    async function load() {
      try {
        const cfg = await getEventConfig(eventId);
        if (cancelled) return;
        setConfig(cfg);

        const state = await getWallState(eventId);
        if (cancelled) return;

        const initial = new Map();
        for (const cell of state.cells) {
          initial.set(cell.cellId, {
            row: cell.row,
            col: cell.col,
            imageUrl: cell.imageUrl,
            name: '',
            isNew: false,
          });
        }
        setTiles(initial);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load wall');
      }
    }

    load();

    // Socket setup
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      socket.emit('join-event', eventId);
    };

    const onDisconnect = () => setConnected(false);

    const onTilePlaced = (data) => {
      // Don't add to grid yet — MosaicWall will fly it in first, then call addTileNow
      setLatestTile({
        cellId: data.cellId,
        row: data.row,
        col: data.col,
        imageUrl: data.imageUrl,
        name: data.name,
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('tile-placed', onTilePlaced);

    // If socket was already connected (e.g. hot reload), join immediately
    if (socket.connected) onConnect();

    return () => {
      cancelled = true;
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('tile-placed', onTilePlaced);
    };
  }, [eventId]);

  return { config, tiles, connected, error, latestTile, addTileNow };
}
