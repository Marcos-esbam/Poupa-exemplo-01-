import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './src/screens/Login';
import Register from './src/screens/Register';
import ForgotPassword from './src/screens/ForgotPassword';
import Profile from './src/screens/Profile';
import NewGoal from './src/screens/NewGoal';
import Goals from './src/screens/Goals';
import Dashboard from './src/screens/Dashboard'; // Adicione esta linha

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="NewGoal" component={NewGoal} />
        <Stack.Screen name="Goals" component={Goals} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}