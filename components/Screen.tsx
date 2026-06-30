import { Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

// Brand logo — hardcoded literal URL (NEVER read from env on-device).
const LOGO_URL =
  'https://d2w5g74r7hbhjx.cloudfront.net/app_5c304078/branding/logo/5114ea13bfde707emr0vux93.png';

type ScreenProps = {
  children: ReactNode;
  /** Show the branded header bar with the logo. Defaults to true. */
  header?: boolean;
  /** Optional element rendered on the right of the header (avatar, action…). */
  headerRight?: ReactNode;
  /** Extra className applied to the content container below the header. */
  contentClassName?: string;
};

/**
 * App-wide screen shell. Wraps content in a top-edge SafeAreaView on a warm
 * off-white canvas and, by default, renders a slim branded header displaying the
 * PhotoRent logo (literal URL) with an optional right slot.
 */
export function Screen({
  children,
  header = true,
  headerRight,
  contentClassName,
}: ScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-neutral-50" edges={['top']}>
      {header && (
        <View className="px-5 pb-2 pt-1 flex-row items-center justify-between">
          <Image
            source={{ uri: LOGO_URL }}
            style={{ height: 30, width: 132 }}
            resizeMode="contain"
            accessibilityLabel="PhotoRent"
          />
          {headerRight ?? <View style={{ width: 40 }} />}
        </View>
      )}
      <View className={contentClassName ?? 'flex-1'}>{children}</View>
    </SafeAreaView>
  );
}
