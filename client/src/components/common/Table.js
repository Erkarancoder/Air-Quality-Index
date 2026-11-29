import React from 'react';

export const Table = ({
  columns = [], // [{ key: 'city', title: 'City', render?: fn }]
  data = [],
  emptyMessage = 'No records found',
  className = '',
}) => {
  return (
    <div className={`table-container ${className}`}>
      <table className="app-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.style}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '32px' }}>
                <span className="text-caption">{emptyMessage}</span>
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={row.id || idx}>
                {columns.map((col) => (
                  <td key={col.key} style={col.style}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
