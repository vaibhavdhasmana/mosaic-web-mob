import React, { useMemo } from 'react';

export default function MosaicGrid({ config, tiles }) {
  const { rows, cols, tileSize } = config;

  // Build a flat array of all cellIds once (cheap memoization)
  const allCellIds = useMemo(() => {
    const arr = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push({ cellId: r * cols + c, row: r, col: c });
      }
    }
    return arr;
  }, [rows, cols]);

  return (
    <div
      className="mosaic-grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${tileSize}px)`,
      }}
    >
      {allCellIds.map(({ cellId }) => {
        const tile = tiles.get(cellId);
        return (
          <div
            key={cellId}
            data-cell-id={cellId}
            className={`mosaic-cell ${tile ? 'filled' : 'empty'} ${
              tile?.isNew ? 'is-new' : ''
            }`}
          >
            {tile && <img src={tile.imageUrl} alt={tile.name || 'guest'} loading="lazy" />}
          </div>
        );
      })}
    </div>
  );
}
