interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="text-lg font-medium text-neutral-700 dark:text-neutral-300 mb-1">{title}</h3>
      <p className="text-sm text-neutral-500 dark:text-neutral-500 max-w-sm">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
