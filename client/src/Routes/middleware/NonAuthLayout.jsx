import React from 'react'
import { Navigate } from 'react-router-dom';
import { decryptData } from '../../Screens/localStorageUtils';
import { useAppConfig } from '../../context/AppConfigContext';
import { ROUTES } from '../../config/appConfig';

const NonAuthLayout = (props) => {
  const { homePathFor } = useAppConfig();
  const userData = decryptData();

  // If user is already logged in, redirect to their home screen
  const home = userData?.token ? homePathFor(userData.user?.role) : null;
  if (home && home !== ROUTES.login) {
    return <Navigate to={home} replace />;
  }

  return (
    <React.Fragment>
      {props.children}
    </React.Fragment>
  )
}

export default NonAuthLayout
