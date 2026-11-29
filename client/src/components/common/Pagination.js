import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { IconButton } from './IconButton';

export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
}) => {
  if (totalPages <= 1) return null;

  return (
    <div
      className={`pagination-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
        padding: '12px 0',
      }}
    >
      <span className="text-caption">
        Page {currentPage} of {totalPages}
      </span>
      <IconButton
        icon={<FiChevronLeft />}
        ariaLabel="Previous page"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        size="sm"
        bordered
      />
      <IconButton
        icon={<FiChevronRight />}
        ariaLabel="Next page"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        size="sm"
        bordered
      />
    </div>
  );
};
