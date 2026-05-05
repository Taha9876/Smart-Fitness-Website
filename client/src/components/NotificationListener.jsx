import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './ToastNotification';
import { supabase } from '../lib/supabase';

export default function NotificationListener() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const toastRef = useRef(toast);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('global_notifications_' + user.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${user.id}`,
      }, async (payload) => {
        const msg = payload.new;
        // Fetch sender name
        const { data: sender } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', msg.sender_id)
          .single();

        toastRef.current?.addToast({
          type: 'message',
          title: `New message from ${sender?.name || 'Someone'}`,
          message: msg.text?.substring(0, 100) || 'You have a new message',
        });
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'appointments',
        filter: `user_id=eq.${user.id}`,
      }, async (payload) => {
        const apt = payload.new;
        const oldApt = payload.old;
        if (apt.status !== oldApt.status) {
          const { data: doctor } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', apt.doctor_id)
            .single();

          const statusLabel = apt.status === 'Confirmed' ? 'accepted' : apt.status === 'Cancelled' ? 'rejected' : apt.status?.toLowerCase();
          toastRef.current?.addToast({
            type: 'appointment',
            title: `Appointment ${statusLabel}`,
            message: `Dr. ${doctor?.name || 'Your doctor'} has ${statusLabel} your appointment`,
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Doctor-specific: listen for new appointment bookings
  useEffect(() => {
    if (!user || profile?.role !== 'doctor') return;

    const channel = supabase
      .channel('doctor_appt_notify_' + user.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'appointments',
        filter: `doctor_id=eq.${user.id}`,
      }, async (payload) => {
        const apt = payload.new;
        const { data: patient } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', apt.user_id)
          .single();

        toastRef.current?.addToast({
          type: 'appointment',
          title: 'New Appointment Request',
          message: `${patient?.name || 'A patient'} has booked an appointment`,
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile?.role]);

  return null;
}
