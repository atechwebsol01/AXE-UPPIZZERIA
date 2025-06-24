import React from 'react';
import { motion } from 'framer-motion';
import { FaUserCheck, FaUserTimes, FaPhone, FaEnvelope } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

const VerificationQueue = ({ users, onVerify, onReject }) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">Pending Verifications</h2>
      </div>
      
      <div className="divide-y divide-gray-100">
        {users.map((user) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-medium text-gray-800">
                  {user.firstName} {user.lastName}
                </h3>
                <div className="mt-1 space-y-1">
                  <p className="text-sm text-gray-600 flex items-center">
                    <FaEnvelope className="mr-2" />
                    {user.email}
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <FaPhone className="mr-2" />
                    {user.phoneNumber}
                  </p>
                  <p className="text-sm text-gray-500">
                    Registered {formatDistanceToNow(new Date(user.createdAt))} ago
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => onVerify(user.id)}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Verify User"
                >
                  <FaUserCheck className="text-xl" />
                </button>
                <button
                  onClick={() => onReject(user.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Reject User"
                >
                  <FaUserTimes className="text-xl" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        
        {users.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No pending verifications
          </div>
        )}
      </div>
    </div>
  );
};

export default VerificationQueue;
