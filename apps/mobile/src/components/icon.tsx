import createIconSet from '@expo/vector-icons/createIconSet';
import glyphMap from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json';

// Our own family name: Expo Go ships an "ionicons" font of its own, and a clash showed every icon as "?" on iPhone.
export const ICON_FAMILY = 'swipehire-ionicons';
export const iconFont = { [ICON_FAMILY]: require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf') };
export const Ionicons = createIconSet(glyphMap, ICON_FAMILY, 'Ionicons.ttf');
export default Ionicons;
