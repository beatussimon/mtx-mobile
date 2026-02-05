import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../../src/components/Button';
import { useTierInfo } from '../../src/hooks/useAuth';

export default function ConsultationsScreen() {
  const { data: tierInfo, isLoading } = useTierInfo();
  const canBook = tierInfo?.can_initiate_consultation || false;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Consultations</Text>
        <Text style={styles.subtitle}>Book sessions with verified experts</Text>
      </View>

      <View style={styles.content}>
        {!canBook ? (
          <View style={styles.upgradeCard}>
            <Text style={styles.lockIcon}>🔒</Text>
            <Text style={styles.upgradeTitle}>Upgrade Required</Text>
            <Text style={styles.upgradeSubtitle}>
              You need Plus/Premium to book consultations.
            </Text>
            <Button title="Upgrade Now" style={styles.upgradeButton} onPress={() => {}} />
          </View>
        ) : (
          <View style={styles.readyCard}>
            <Text style={styles.checkIcon}>✓</Text>
            <Text style={styles.readyTitle}>Ready to book!</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>How it works</Text>
        <View style={styles.stepsContainer}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Find an Expert</Text>
              <Text style={styles.stepSubtitle}>Browse verified professionals</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Check Availability</Text>
              <Text style={styles.stepSubtitle}>Select available time slots</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Book & Chat</Text>
              <Text style={styles.stepSubtitle}>Message within consultation bounds</Text>
            </View>
          </View>
        </View>

        <Button
          title="Find Experts"
          fullWidth
          style={styles.findButton}
          onPress={() => {}}
          disabled={!canBook}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  upgradeCard: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fcd34d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  lockIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#92400e',
  },
  upgradeSubtitle: {
    fontSize: 14,
    color: '#a16207',
    marginTop: 4,
  },
  upgradeButton: {
    marginTop: 12,
  },
  readyCard: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  checkIcon: {
    fontSize: 24,
  },
  readyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#166534',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  stepsContainer: {
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0284c7',
  },
  stepContent: {
    marginLeft: 12,
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  findButton: {
    marginTop: 24,
  },
});
