import React from 'react';

export const Card = ({
  children,
  title,
  subtitle,
  action,
  footer,
  hoverable = false,
  className = '',
  bodyClassName = '',
  ...props
}) => {
  return (
    <div className={`app-card ${hoverable ? 'app-card-hover' : ''} ${className}`} {...props}>
      {(title || action) && (
        <div className="app-card-header">
          <div>
            {title && <h3 className="app-card-title">{title}</h3>}
            {subtitle && <p className="text-caption" style={{ marginTop: 2 }}>{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={`app-card-body ${bodyClassName}`}>{children}</div>
      {footer && <div className="app-card-footer">{footer}</div>}
    </div>
  );
};
