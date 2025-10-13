import React, { useEffect, useState } from 'react';
import { PhoneCallIcon, UserIcon, ClockIcon, CalendarIcon, PhoneIcon, FileTextIcon, AlertTriangleIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
import Modal from './Modal';
import Badge from './Badge';
import Drawer from './Drawer';
import Button from './Button';
interface CallDetails {
  id: number;
  userName: string;
  studentName: string;
  phone: string;
  status: string;
  duration: string;
  dateTime: string;
  notes?: string;
  recordingUrl?: string;
}
interface CallDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  call: CallDetails | null;
  onAddNote: (id: number, note: string) => void;
}
const CallDetailsModal: React.FC<CallDetailsModalProps> = ({
  isOpen,
  onClose,
  call,
  onAddNote
}) => {
  const [note, setNote] = useState('');
  const [isDrawerView, setIsDrawerView] = useState(window.innerWidth >= 768);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (call) {
      setNote(call.notes || '');
    }
  }, [call]);
  useEffect(() => {
    const handleResize = () => {
      setIsDrawerView(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (call) {
      setIsSubmitting(true);
      // Simulate API call delay
      setTimeout(() => {
        onAddNote(call.id, note);
        setIsSubmitting(false);
      }, 500);
    }
  };
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Connected':
        return 'success';
      case 'Not Answered':
        return 'danger';
      case 'Busy':
        return 'warning';
      default:
        return 'gray';
    }
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Connected':
        return <CheckCircleIcon size={20} className="text-green-600" />;
      case 'Not Answered':
        return <XCircleIcon size={20} className="text-red-600" />;
      case 'Busy':
        return <AlertTriangleIcon size={20} className="text-yellow-600" />;
      default:
        return null;
    }
  };
  if (!call) return null;
  const content = <div className="space-y-6">
      {/* Call summary */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-5 rounded-lg shadow-sm">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4 shadow-inner">
            <PhoneCallIcon size={24} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              {call.studentName}
              <span className="ml-2">
                <Badge variant={getBadgeVariant(call.status)} size="sm">
                  {call.status}
                </Badge>
              </span>
            </h3>
            <div className="flex items-center text-sm text-gray-600">
              <PhoneIcon size={14} className="mr-1" />
              {call.phone}
            </div>
          </div>
          <div className="ml-auto flex items-center">
            {getStatusIcon(call.status)}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm bg-white p-3 rounded-md shadow-sm">
          <div className="flex items-center">
            <UserIcon size={16} className="text-gray-400 mr-2" />
            <span className="text-gray-600">Caller: </span>
            <span className="ml-1 font-medium">{call.userName}</span>
          </div>
          <div className="flex items-center">
            <ClockIcon size={16} className="text-gray-400 mr-2" />
            <span className="text-gray-600">Duration: </span>
            <span className="ml-1 font-medium">{call.duration}</span>
          </div>
          <div className="flex items-center">
            <CalendarIcon size={16} className="text-gray-400 mr-2" />
            <span className="text-gray-600">Time: </span>
            <span className="ml-1 font-medium">{call.dateTime}</span>
          </div>
        </div>
      </div>
      {/* Call recording */}
      {call.recordingUrl && <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <FileTextIcon size={16} className="mr-2 text-blue-500" />
            Call Recording
          </h4>
          <div className="bg-gray-50 p-4 rounded-md">
            <audio controls className="w-full">
              <source src={call.recordingUrl} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        </div>}
      {/* Call notes */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <FileTextIcon size={16} className="mr-2 text-blue-500" />
          Call Notes
        </h4>
        <form onSubmit={handleSubmit}>
          <textarea className="w-full border border-gray-300 rounded-md p-3 focus:ring-blue-500 focus:border-blue-500 transition-colors" rows={4} value={note} onChange={e => setNote(e.target.value)} placeholder="Add notes about this call..."></textarea>
          <div className="mt-3 flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Notes'}
            </Button>
          </div>
        </form>
      </div>
      {/* Follow-up actions */}
      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          Follow-up Actions
        </h4>
        <div className="flex flex-wrap gap-2">
          <button className="px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors flex items-center">
            <CalendarIcon size={14} className="mr-1.5" />
            Schedule Follow-up
          </button>
          <button className="px-3 py-2 text-sm bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors flex items-center">
            <CheckCircleIcon size={14} className="mr-1.5" />
            Mark as Resolved
          </button>
          <button className="px-3 py-2 text-sm bg-purple-50 text-purple-700 rounded-md hover:bg-purple-100 transition-colors flex items-center">
            <UserIcon size={14} className="mr-1.5" />
            Assign to Another User
          </button>
        </div>
      </div>
    </div>;
  return isDrawerView ? <Drawer isOpen={isOpen} onClose={onClose} title="Call Details" size="md">
      {content}
    </Drawer> : <Modal isOpen={isOpen} onClose={onClose} title="Call Details" size="lg">
      {content}
    </Modal>;
};
export default CallDetailsModal;