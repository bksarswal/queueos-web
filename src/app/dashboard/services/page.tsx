import { ServiceTable } from '@/modules/service';

const ServicesPage = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        Service Management
      </h1>
      <ServiceTable items={[]} />
    </div>
  );
};

export default ServicesPage;
