import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Linking,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTierInfo } from '../../src/hooks/useAuth';
import { Loader } from '../../src/components/Loader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Colors matching the theme
const colors = {
  primary: '#0ea5e9',
  primaryLight: '#e0f2fe',
  primary600: '#0284c7',
  primary50: '#f0f9ff',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary200: '#e2e8f0',
  secondary500: '#64748b',
  secondary700: '#334155',
  secondary900: '#0f172a',
  amber50: '#fffbeb',
  amber400: '#fbbf24',
  amber900: '#78350f',
  green100: '#dcfce7',
  green500: '#22c55e',
};

// Tier information
const TIERS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 0,
    period: 'Free',
    description: 'Perfect for getting started',
    features: [
      'Browse professionals',
      'Read articles & research',
      'Follow professionals',
      'Basic search',
    ],
    highlighted: false,
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 19.99,
    period: '/month',
    description: 'Great for regular users',
    features: [
      'Everything in Basic',
      '5 video consultations/month',
      '3 audio consultations/month',
      'Unlimited chat consultations',
      'Priority support',
      'Advanced search filters',
    ],
    highlighted: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 49.99,
    period: '/month',
    description: 'For power users',
    features: [
      'Everything in Plus',
      'Unlimited video consultations',
      'Unlimited audio consultations',
      'Unlimited chat consultations',
      '1-on-1 mentorship sessions',
      'Early access to new features',
      'Exclusive content',
      '24/7 priority support',
    ],
    highlighted: true,
  },
];

// FAQ items
const FAQS = [
  {
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your subscription at any time. Your benefits will continue until the end of your billing period.',
  },
  {
    question: 'What payment methods are accepted?',
    answer: 'We accept all major credit cards (Visa, Mastercard, American Express) and PayPal.',
  },
  {
    question: 'Can I switch between tiers?',
    answer: 'Yes, you can upgrade or downgrade your tier at any time. Changes take effect on your next billing cycle.',
  },
  {
    question: 'Is there a free trial?',
    answer: 'We offer a 7-day free trial for Plus and Premium tiers. No credit card required to start.',
  },
];

// Feature Check Icon
function FeatureCheck() {
  return (
    <View style={styles.featureCheck}>
      <Ionicons name="checkmark" size={14} color={colors.green500} />
    </View>
  );
}

// Current Tier Badge
function CurrentTierBadge({ tier }: { tier: string }) {
  const tierInfo = TIERS.find((t) => t.id.toLowerCase() === tier.toLowerCase());

  if (!tierInfo) return null;

  return (
    <View style={styles.currentTierBadge}>
      <Ionicons name="star" size={16} color="white" />
      <Text style={styles.currentTierText}>
        {tierInfo.name} Member
      </Text>
    </View>
  );
}

// Tier Card Component
function TierCard({
  tier,
  currentTier,
  onSelect,
}: {
  tier: typeof TIERS[0];
  currentTier: string;
  onSelect: () => void;
}) {
  const isCurrent = currentTier.toLowerCase() === tier.id.toLowerCase();
  const isCurrentOrHigher = ['basic', 'plus', 'premium'].indexOf(currentTier.toLowerCase()) >=
    ['basic', 'plus', 'premium'].indexOf(tier.id);

  const cardStyle = tier.highlighted
    ? { ...styles.tierCard, ...styles.tierCardHighlighted }
    : { ...styles.tierCard, ...styles.tierCardDefault };

  const buttonStyle = isCurrent
    ? { ...styles.tierButton, ...styles.tierButtonCurrent }
    : tier.highlighted
    ? { ...styles.tierButton, ...styles.tierButtonHighlighted }
    : { ...styles.tierButton, ...styles.tierButtonDefault };

  return (
    <View style={cardStyle}>
      {/* Header */}
      <View style={styles.tierHeader}>
        <View>
          <Text style={styles.tierName}>{tier.name}</Text>
          <Text style={styles.tierDescription}>{tier.description}</Text>
        </View>
        {tier.highlighted && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>POPULAR</Text>
          </View>
        )}
      </View>

      {/* Price */}
      <View style={styles.tierPrice}>
        <Text style={styles.tierPriceText}>
          ${tier.price.toFixed(2)}
        </Text>
        <Text style={styles.tierPeriod}>{tier.period}</Text>
      </View>

      {/* Features */}
      <View style={styles.featuresList}>
        {tier.features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <FeatureCheck />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      {/* Action Button */}
      <TouchableOpacity
        style={buttonStyle}
        onPress={onSelect}
        disabled={isCurrent}
        activeOpacity={0.8}
      >
        <Text
          style={isCurrent ? styles.tierButtonTextCurrent : styles.tierButtonText}
        >
          {isCurrent
            ? 'Current Plan'
            : isCurrentOrHigher
            ? 'Downgrade'
            : 'Upgrade'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// FAQ Item Component
function FAQItem({ item, isOpen, onToggle }: {
  item: typeof FAQS[0];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.faqItem}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>
          {item.question}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.secondary500}
        />
      </View>
      {isOpen && (
        <Text style={styles.faqAnswer}>
          {item.answer}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// Benefits Section
function BenefitsSection({ currentTier }: { currentTier: string }) {
  const tierIndex = ['basic', 'plus', 'premium'].indexOf(currentTier.toLowerCase());
  const benefits = TIERS.slice(0, tierIndex + 1).flatMap((t) => t.features);

  return (
    <View style={styles.benefitsSection}>
      <Text style={styles.benefitsTitle}>
        Your Current Benefits
      </Text>
      <View style={styles.benefitsList}>
        {benefits.slice(0, 6).map((benefit, index) => (
          <View
            key={index}
            style={styles.benefitBadge}
          >
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
        {benefits.length > 6 && (
          <View style={styles.benefitBadgeMore}>
            <Text style={styles.benefitTextMore}>
              +{benefits.length - 6} more
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function TierManagementScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  // Fetch tier info
  const { data: tierInfo, isLoading, refetch } = useTierInfo();

  const currentTier = tierInfo?.display_tier?.toLowerCase() || 'basic';

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Handle tier selection
  const handleTierSelect = (tierId: string) => {
    // Navigate to upgrade/payment screen
    router.push({
      pathname: '/bookings/create',
      params: { tier: tierId },
    });
  };

  // Handle FAQ toggle
  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  // Handle contact support
  const handleContactSupport = () => {
    Linking.openURL('mailto:support@mtx.com');
  };

  if (isLoading) {
    return <Loader fullScreen text="Loading tier information..." />;
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Membership Tiers
        </Text>
        <Text style={styles.headerSubtitle}>
          Choose the plan that fits your needs
        </Text>

        {/* Current Tier Badge */}
        {currentTier && (
          <View style={styles.currentTierContainer}>
            <CurrentTierBadge tier={currentTier} />
          </View>
        )}
      </View>

      {/* Benefits for current tier */}
      {currentTier && <BenefitsSection currentTier={currentTier} />}

      {/* Tier Cards */}
      <View style={styles.tiersContainer}>
        {TIERS.map((tier) => (
          <View key={tier.id} style={styles.tierWrapper}>
            <TierCard
              tier={tier}
              currentTier={currentTier}
              onSelect={() => handleTierSelect(tier.id)}
            />
          </View>
        ))}
      </View>

      {/* FAQ Section */}
      <View style={styles.faqContainer}>
        <Text style={styles.faqTitle}>
          Frequently Asked Questions
        </Text>

        {FAQS.map((item, index) => (
          <FAQItem
            key={index}
            item={item}
            isOpen={openFAQ === index}
            onToggle={() => toggleFAQ(index)}
          />
        ))}
      </View>

      {/* Contact Support */}
      <TouchableOpacity
        style={styles.contactSupport}
        onPress={handleContactSupport}
      >
        <Ionicons name="mail-outline" size={18} color={colors.secondary500} />
        <Text style={styles.contactSupportText}>
          Need help? Contact support
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary50,
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.secondary500,
    marginTop: 4,
  },
  currentTierContainer: {
    marginTop: 16,
  },
  currentTierBadge: {
    backgroundColor: colors.primary600,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  currentTierText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 14,
  },
  benefitsSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 24,
    marginTop: 24,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 12,
  },
  benefitsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  benefitBadge: {
    backgroundColor: colors.primary50,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  benefitText: {
    color: colors.primary600,
    fontSize: 12,
  },
  benefitBadgeMore: {
    backgroundColor: colors.secondary100,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  benefitTextMore: {
    color: colors.secondary700,
    fontSize: 12,
  },
  tiersContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  tierWrapper: {
    marginBottom: 16,
  },
  tierCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
  },
  tierCardDefault: {
    backgroundColor: 'white',
    borderColor: colors.secondary200,
  },
  tierCardHighlighted: {
    backgroundColor: colors.amber50,
    borderColor: colors.amber400,
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  tierName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  tierDescription: {
    fontSize: 14,
    color: colors.secondary500,
    marginTop: 4,
  },
  popularBadge: {
    backgroundColor: colors.amber400,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  popularText: {
    color: colors.amber900,
    fontSize: 12,
    fontWeight: 'bold',
  },
  tierPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 16,
  },
  tierPriceText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  tierPeriod: {
    fontSize: 14,
    color: colors.secondary500,
    marginLeft: 4,
  },
  featuresList: {
    marginTop: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureText: {
    fontSize: 14,
    color: colors.secondary700,
    flex: 1,
  },
  tierButton: {
    marginTop: 24,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tierButtonCurrent: {
    backgroundColor: colors.secondary100,
  },
  tierButtonDefault: {
    backgroundColor: colors.primary,
  },
  tierButtonHighlighted: {
    backgroundColor: colors.amber400,
  },
  tierButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  tierButtonTextCurrent: {
    color: colors.secondary500,
    fontWeight: '600',
    fontSize: 16,
  },
  faqContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 80,
  },
  faqTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 16,
  },
  faqItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.secondary200,
    padding: 16,
    marginBottom: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    flex: 1,
    paddingRight: 16,
  },
  faqAnswer: {
    fontSize: 14,
    color: colors.secondary500,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
  },
  contactSupport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 24,
    marginBottom: 40,
  },
  contactSupportText: {
    color: colors.secondary500,
    fontSize: 14,
    marginLeft: 8,
  },
});
