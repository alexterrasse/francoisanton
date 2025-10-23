"use client";

import { useState } from 'react';

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'warning' | 'danger';
  onConfirm: () => void;
}

export function useModal() {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'warning',
    onConfirm: () => {}
  });

  const showModal = (title: string, message: string, type: ModalState['type'] = 'info') => {
    setModal({
      isOpen: true,
      title,
      message,
      type
    });
  };

  const showConfirm = (
    title: string, 
    message: string, 
    onConfirm: () => void, 
    type: ConfirmModalState['type'] = 'warning'
  ) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      type,
      onConfirm
    });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  return {
    modal,
    confirmModal,
    showModal,
    showConfirm,
    closeModal,
    closeConfirmModal
  };
}

