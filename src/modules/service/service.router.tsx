import { ServiceTable } from './components/ServiceTable';

export const ServiceRouter = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        Service Management
      </h1>
      <ServiceTable items={[]} />
    </div>
  );
};
