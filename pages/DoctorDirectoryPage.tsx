
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doctor } from '../types';
import * as doctorService from '../services/doctorService';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';

const DoctorCard: React.FC<{ doctor: Doctor }> = ({ doctor }) => (
  <Card className="flex flex-col text-center items-center hover:shadow-xl transition-shadow hover:border-brand-gold border border-transparent">
    <img src={doctor.avatarUrl} alt={doctor.name} className="w-24 h-24 rounded-full mb-4" />
    <h3 className="text-lg font-bold text-brand-light">{doctor.name}</h3>
    <p className="text-brand-gold">{doctor.specialty}</p>
    <p className="text-sm text-brand-muted mt-1">{doctor.location}</p>
    <div className="mt-4 flex flex-col gap-2 w-full px-4">
        <Link to={`/doctors/${doctor.id}`} className="w-full block px-4 py-2 bg-brand-gold text-brand-dark rounded-md hover:bg-opacity-90 transition font-semibold text-center">
            View Profile
        </Link>
        <Link to={`/consultation/${doctor.id}`} className="w-full block px-4 py-2 bg-brand-surface border border-brand-gold text-brand-gold rounded-md hover:bg-brand-gold hover:text-brand-dark transition font-semibold text-center">
            Start Chat
        </Link>
    </div>
  </Card>
);

const DoctorDirectoryPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      const allDoctors = await doctorService.getDoctors();
      setDoctors(allDoctors);
      setLoading(false);
    };
    fetchDoctors();
  }, []);

  const specialties = [...new Set(doctors.map(doc => doc.specialty))].sort();

  const filteredDoctors = doctors.filter(doc => {
    const nameMatch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const specialtyMatch = !selectedSpecialty || doc.specialty === selectedSpecialty;
    return nameMatch && specialtyMatch;
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-brand-light mb-6">Find a Doctor</h1>
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:flex-grow p-3 border border-brand-muted/30 rounded-md bg-brand-surface text-brand-light focus:ring-brand-gold focus:border-brand-gold"
        />
        <select
          value={selectedSpecialty}
          onChange={(e) => setSelectedSpecialty(e.target.value)}
          className="w-full sm:w-auto sm:min-w-[200px] p-3 border border-brand-muted/30 rounded-md bg-brand-surface text-brand-light focus:ring-brand-gold focus:border-brand-gold"
          aria-label="Filter by specialty"
        >
          <option value="">All Specialties</option>
          {specialties.map(specialty => (
            <option key={specialty} value={specialty}>
              {specialty}
            </option>
          ))}
        </select>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map(doctor => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))
          ) : (
            <p className="text-brand-muted col-span-full text-center">No doctors found matching your criteria.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorDirectoryPage;
