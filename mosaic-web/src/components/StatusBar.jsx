import React from 'react';

export default function StatusBar({ connected, filled, total, latestTile }) {
  return (
    <div className="status-bar">
      <div className="status-left">
        <span className={`dot ${connected ? 'on' : 'off'}`} />
        <span>{connected ? 'Live' : 'Reconnecting…'}</span>
      </div>

      <div className="status-center">
        <strong>{filled}</strong> / {total} photos
      </div>

      <div className="status-right">
        {latestTile && (
          <>
            <img src={latestTile.imageUrl} alt="" className="latest-thumb" />
            <span>{latestTile.name || 'New guest'}</span>
          </>
        )}
      </div>
    </div>
  );
}
