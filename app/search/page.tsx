import DonorSearch from '@/components/patients/DonorSearch';
import { PublicForm } from '@/components/PublicForm';

export default function SearchPage() {
  return (
    <PublicForm title="Search donors" description="Sign in with Donors access to search the directory by blood group or city.">
      <DonorSearch />
    </PublicForm>
  );
}
