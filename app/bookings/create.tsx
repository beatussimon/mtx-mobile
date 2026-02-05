import { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useProfessional, useProfessionalAvailability, useCreateBooking } from '../../src/hooks/useProfessionals';
import { useAuthStore } from '../../src/store';
import { Button } from '../../src/components/Button';
import { Loader, Skeleton } from '../../src/components/Loader';
import { Avatar } from '../../src/components/Avatar';
import type { AvailabilitySlot } from '../../src/types/api';

// Consultation type
type ConsultationType = 'video' | 'audio' | 'chat';

// Consultation type options
const CONSULTATION_TYPES: { type: ConsultationType; label: string; icon: string; description: string }[] = [
  { type: 'video', label: 'Video Call', icon: 'videocam', description: 'Face-to-face video consultation' },
  { type: 'audio', label: 'Voice Call', icon: 'call', description: 'Voice-only consultation' },
  { type: 'chat', label: 'Chat', icon: 'chatbubble', description: 'Text-based consultation' },
];

// Consultation costs (gCredits)
const CONSULTATION_COSTS: Record<ConsultationType, number> = {
  video: 50,
  audio: 30,
  chat: 20,
};

// Colors
const colors = {
  primary: '#0ea5e9',
  primary50: '#f0f9ff',
  primary600: '#0284c7',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary200: '#e2e8f0',
  secondary400: '#94a3b8',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary900: '#0f172a',
  amber50: '#fffbeb',
  amber800: '#92400e',
  white: '#ffffff',
};

// Generate next 14 days for date picker
function generateNextDays(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(date);
  }
  return dates;
}

// Format date for display
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Format time for display
function formatTime(timeStr: string): string {
  const date = new Date(timeStr);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Professional info header component
function ProfessionalHeader({ professional }: { professional: any }) {
  return (
    <View style={styles.professionalHeader}>
      <Avatar
        source={professional.photo ? { uri: professional.photo } : null}
        name={professional.user?.first_name || 'Professional'}
        size="lg"
      />
      <View style={styles.professionalInfo}>
        <View style={styles.professionalNameRow}>
          <Text style={styles.professionalName}>
            {professional.user?.first_name} {professional.user?.last_name}
          </Text>
          {professional.is_verified && (
            <Ionicons name="checkmark-circle" size={16} color="#F59E0B" style={{ marginLeft: 4 }} />
          )}
        </View>
        <Text style={styles.professionalSubfield}>{professional.subfield}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text style={styles.ratingText}>
            {professional.average_rating?.toFixed(1) || 'N/A'}
          </Text>
          <Text style={styles.reviewCountText}>
            ({professional.review_count || 0} reviews)
          </Text>
        </View>
      </View>
    </View>
  );
}

// Consultation type selector component
function ConsultationTypeSelector({
  selectedType,
  onSelect,
}: {
  selectedType: ConsultationType;
  onSelect: (type: ConsultationType) => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Consultation Type</Text>
      <View style={styles.typeRow}>
        {CONSULTATION_TYPES.map((option) => (
          <TouchableOpacity
            key={option.type}
            onPress={() => onSelect(option.type)}
            style={[
              styles.typeCard,
              selectedType === option.type
                ? styles.typeCardSelected
                : styles.typeCardDefault,
            ]}
            activeOpacity={0.7}
          >
            <View style={styles.typeContent}>
              <Ionicons
                name={option.icon as any}
                size={28}
                color={selectedType === option.type ? colors.primary : '#6b7280'}
              />
              <Text
                style={[
                  styles.typeLabel,
                  selectedType === option.type ? styles.typeLabelSelected : styles.typeLabelDefault,
                ]}
              >
                {option.label}
              </Text>
              <Text style={styles.typeDescription}>{option.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// Date picker component
function DatePicker({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
}) {
  const dates = useMemo(() => generateNextDays(), []);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select Date</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dateScroll}
      >
        {dates.map((date, index) => {
          const isSelected = selectedDate?.toDateString() === date.toDateString();
          const isToday = date.toDateString() === new Date().toDateString();
          
          return (
            <TouchableOpacity
              key={index}
              onPress={() => onSelectDate(date)}
              style={[
                styles.dateCard,
                isSelected
                  ? styles.dateCardSelected
                  : styles.dateCardDefault,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dateLabel,
                  isSelected ? styles.dateLabelSelected : styles.dateLabelDefault,
                ]}
              >
                {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
              </Text>
              <Text
                style={[
                  styles.dateNumber,
                  isSelected ? styles.dateNumberSelected : styles.dateNumberDefault,
                ]}
              >
                {date.getDate()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

// Time slot picker component
function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  loading,
}: {
  slots: AvailabilitySlot[];
  selectedSlot: AvailabilitySlot | null;
  onSelectSlot: (slot: AvailabilitySlot) => void;
  loading: boolean;
}) {
  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Time Slots</Text>
        <View style={styles.slotsRow}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} style={styles.skeletonSlot} />
          ))}
        </View>
      </View>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Time Slots</Text>
        <View style={styles.noSlotsContainer}>
          <Ionicons name="calendar-outline" size={32} color="#9ca3af" />
          <Text style={styles.noSlotsText}>No available slots for this date</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Available Time Slots</Text>
      <View style={styles.slotsRow}>
        {slots.map((slot) => {
          const isSelected = selectedSlot?.id === slot.id;
          const isBooked = slot.is_booked;
          
          return (
            <TouchableOpacity
              key={slot.id}
              onPress={() => !isBooked && onSelectSlot(slot)}
              disabled={isBooked}
              style={[
                styles.slotCard,
                isSelected
                  ? styles.slotCardSelected
                  : isBooked
                  ? styles.slotCardBooked
                  : styles.slotCardDefault,
              ]}
              activeOpacity={isBooked ? 1 : 0.7}
            >
              <Text
                style={[
                  styles.slotTime,
                  isSelected
                    ? styles.slotTimeSelected
                    : isBooked
                    ? styles.slotTimeBooked
                    : styles.slotTimeDefault,
                ]}
              >
                {formatTime(slot.start_time)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// Tier/gCredits display component
function TierCreditsDisplay({
  tier,
  consultationType,
}: {
  tier: string | null;
  consultationType: ConsultationType;
}) {
  const cost = CONSULTATION_COSTS[consultationType];
  const canAfford = tier === 'plus' || tier === 'premium';
  
  return (
    <View style={styles.creditsContainer}>
      <View style={styles.creditsRow}>
        <View>
          <Text style={styles.creditsLabel}>Your Tier</Text>
          <Text style={styles.creditsValue}>{tier || 'Basic'}</Text>
        </View>
        <View style={styles.creditsEnd}>
          <Text style={styles.creditsLabel}>Consultation Cost</Text>
          <View style={styles.creditsRow}>
            <Ionicons name="wallet" size={18} color="#F59E0B" />
            <Text style={styles.creditsValue}>
              {cost} gCredits
            </Text>
          </View>
        </View>
      </View>
      {!canAfford && (
        <View style={styles.upgradeWarning}>
          <Ionicons name="information-circle" size={18} color="#F59E0B" />
          <Text style={styles.upgradeText}>
            Upgrade to Plus or Premium to book consultations
          </Text>
        </View>
      )}
    </View>
  );
}

// Notes input component
function NotesInput({
  notes,
  onChangeNotes,
}: {
  notes: string;
  onChangeNotes: (notes: string) => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Reason for Consultation</Text>
      <TextInput
        value={notes}
        onChangeText={onChangeNotes}
        placeholder="Briefly describe what you'd like to discuss..."
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        style={styles.notesInput}
        placeholderTextColor="#9ca3af"
      />
    </View>
  );
}

// Confirmation summary component
function ConfirmationSummary({
  professional,
  consultationType,
  selectedDate,
  selectedSlot,
  notes,
}: {
  professional: any;
  consultationType: ConsultationType;
  selectedDate: Date | null;
  selectedSlot: AvailabilitySlot | null;
  notes: string;
}) {
  const cost = CONSULTATION_COSTS[consultationType];
  
  return (
    <View style={styles.summaryContainer}>
      <Text style={styles.summaryTitle}>Booking Summary</Text>
      
      <View style={styles.summaryRow}>
        <Ionicons name="person" size={18} color="#6b7280" />
        <Text style={styles.summaryText}>
          {professional.user?.first_name} {professional.user?.last_name}
        </Text>
      </View>
      
      <View style={styles.summaryRow}>
        <Ionicons
          name={consultationType === 'video' ? 'videocam' : consultationType === 'audio' ? 'call' : 'chatbubble'}
          size={18}
          color="#6b7280"
        />
        <Text style={styles.summaryText}>
          {CONSULTATION_TYPES.find((t) => t.type === consultationType)?.label}
        </Text>
      </View>
      
      {selectedDate && selectedSlot && (
        <View style={styles.summaryRow}>
          <Ionicons name="calendar" size={18} color="#6b7280" />
          <Text style={styles.summaryText}>
            {formatDate(selectedDate)} at {formatTime(selectedSlot.start_time)}
          </Text>
        </View>
      )}
      
      <View style={styles.summaryRow}>
        <Ionicons name="wallet" size={18} color="#6b7280" />
        <Text style={styles.summaryText}>{cost} gCredits</Text>
      </View>
      
      {notes && (
        <View style={styles.summaryRow}>
          <Ionicons name="text" size={18} color="#6b7280" style={{ marginTop: 2 }} />
          <Text style={styles.summaryNotes} numberOfLines={2}>
            {notes}
          </Text>
        </View>
      )}
    </View>
  );
}

// Main booking screen component
export default function CreateBookingScreen() {
  const { professionalId } = useLocalSearchParams<{ professionalId: string }>();
  const router = useRouter();
  const id = parseInt(professionalId, 10);
  
  const { tier } = useAuthStore();
  const [consultationType, setConsultationType] = useState<ConsultationType>('video');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<'details' | 'confirm'>('details');
  
  // Fetch professional data
  const { data: professional, isLoading: professionalLoading } = useProfessional(id);
  
  // Fetch availability when date is selected
  const { data: availability, isLoading: availabilityLoading } = useProfessionalAvailability(id, {
    include_booked: false,
  });
  
  // Filter slots for selected date
  const availableSlots = useMemo(() => {
    if (!availability?.results || !selectedDate) return [];
    return availability.results.filter((slot: AvailabilitySlot) => {
      const slotDate = new Date(slot.start_time).toDateString();
      return slotDate === selectedDate.toDateString() && !slot.is_booked;
    });
  }, [availability, selectedDate]);
  
  // Create booking mutation
  const createBookingMutation = useCreateBooking();
  
  const isSubmitting = createBookingMutation.isPending;
  const canBook = tier === 'plus' || tier === 'premium';
  const isFormValid = selectedDate && selectedSlot && canBook;
  
  const handleConfirmBooking = async () => {
    if (!selectedSlot || !professional) return;
    
    try {
      const booking = await createBookingMutation.mutateAsync({
        expert: id,
        consultation_type: consultationType,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
        notes: notes || undefined,
      });
      
      Alert.alert(
        'Booking Confirmed!',
        'Your consultation has been successfully booked.',
        [
          {
            text: 'View Details',
            onPress: () => router.push(`/consultations/${booking.id}`),
          },
          {
            text: 'Go to Messages',
            onPress: () => {
              // Navigate to messages to start conversation
              router.push(`/messages/${booking.conversation || booking.id}`);
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Booking Failed',
        error.message || 'Unable to create booking. Please try again.'
      );
    }
  };
  
  // Loading state
  if (professionalLoading) {
    return (
      <View style={styles.container}>
        <Loader fullScreen text="Loading booking details..." />
      </View>
    );
  }
  
  // Error state - professional not found
  if (!professional) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Professional not found</Text>
          <Button title="Go Back" onPress={() => router.back()} />
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Consultation</Text>
        <View style={styles.placeholder} />
      </View>
      
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Professional Info */}
        <ProfessionalHeader professional={professional} />
        
        {/* Tier/Credits Display */}
        <View style={styles.creditsSection}>
          <TierCreditsDisplay tier={tier} consultationType={consultationType} />
        </View>
        
        {/* Continue Button */}
        <View style={styles.buttonContainer}>
          <Button
            title={step === 'details' ? 'Continue to Confirm' : 'Confirm Booking'}
            onPress={() => {
              if (step === 'details') {
                setStep('confirm');
              } else {
                handleConfirmBooking();
              }
            }}
            loading={isSubmitting}
            disabled={!isFormValid || isSubmitting}
            size="lg"
          />
        </View>
        
        {step === 'confirm' && (
          <>
            {/* Confirmation Summary */}
            <View style={styles.confirmationSection}>
              <ConfirmationSummary
                professional={professional}
                consultationType={consultationType}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                notes={notes}
              />
            </View>
            
            {/* Confirm Button */}
            <View style={styles.buttonContainer}>
              <Button
                title={isSubmitting ? 'Booking...' : 'Confirm Booking'}
                onPress={handleConfirmBooking}
                loading={isSubmitting}
                disabled={!isFormValid || isSubmitting}
                size="lg"
              />
            </View>
          </>
        )}
        
        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary900,
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    flex: 1,
  },
  professionalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  professionalInfo: {
    flex: 1,
    marginLeft: 12,
  },
  professionalNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  professionalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  professionalSubfield: {
    fontSize: 12,
    color: colors.secondary500,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    color: colors.secondary700,
    marginLeft: 4,
  },
  reviewCountText: {
    fontSize: 12,
    color: colors.secondary400,
    marginLeft: 4,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  typeCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
  },
  typeCardSelected: {
    backgroundColor: colors.primary50,
    borderColor: colors.primary600,
  },
  typeCardDefault: {
    backgroundColor: colors.white,
    borderColor: colors.secondary200,
  },
  typeContent: {
    alignItems: 'center',
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  typeLabelSelected: {
    color: colors.primary600,
  },
  typeLabelDefault: {
    color: colors.secondary700,
  },
  typeDescription: {
    fontSize: 10,
    color: colors.secondary500,
    marginTop: 4,
    textAlign: 'center',
  },
  dateScroll: {
    gap: 12,
  },
  dateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 72,
  },
  dateCardSelected: {
    backgroundColor: colors.primary600,
  },
  dateCardDefault: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.secondary200,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  dateLabelSelected: {
    color: colors.white,
  },
  dateLabelDefault: {
    color: colors.secondary600,
  },
  dateNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  dateNumberSelected: {
    color: colors.white,
  },
  dateNumberDefault: {
    color: colors.secondary900,
  },
  slotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skeletonSlot: {
    height: 48,
    borderRadius: 12,
    width: 80,
    backgroundColor: colors.secondary100,
  },
  noSlotsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    backgroundColor: colors.secondary50,
    borderRadius: 12,
  },
  noSlotsText: {
    color: colors.secondary500,
    marginTop: 8,
  },
  slotCard: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 80,
  },
  slotCardSelected: {
    backgroundColor: colors.primary600,
  },
  slotCardBooked: {
    backgroundColor: colors.secondary100,
  },
  slotCardDefault: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.secondary200,
  },
  slotTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  slotTimeSelected: {
    color: colors.white,
  },
  slotTimeBooked: {
    color: colors.secondary400,
  },
  slotTimeDefault: {
    color: colors.secondary700,
  },
  creditsSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  creditsContainer: {
    backgroundColor: colors.secondary50,
    borderRadius: 12,
    padding: 16,
  },
  creditsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creditsEnd: {
    alignItems: 'flex-end',
  },
  creditsLabel: {
    fontSize: 12,
    color: colors.secondary600,
  },
  creditsValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    textTransform: 'capitalize',
  },
  upgradeWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: colors.amber50,
    borderRadius: 8,
  },
  upgradeText: {
    fontSize: 12,
    color: colors.amber800,
    marginLeft: 8,
  },
  notesInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.secondary200,
    borderRadius: 12,
    padding: 16,
    color: colors.secondary900,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  confirmationSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  summaryContainer: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.secondary200,
    borderRadius: 12,
    padding: 16,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 13,
    color: colors.secondary700,
    marginLeft: 8,
  },
  summaryNotes: {
    fontSize: 12,
    color: colors.secondary500,
    marginLeft: 8,
    flex: 1,
  },
  bottomPadding: {
    height: 60,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary900,
    marginTop: 16,
    marginBottom: 16,
  },
});
