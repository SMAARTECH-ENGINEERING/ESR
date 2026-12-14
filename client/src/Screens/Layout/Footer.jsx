import React from 'react'
import { Box, Link, Stack, Typography } from '@mui/material';
import { useAppConfig } from '../../context/AppConfigContext';

const Footer = () => {
    const { brand, footer } = useAppConfig();
    const currentYear = new Date().getFullYear();

    return (
        <Box
            component="footer"
            sx={{ bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', px: 3, py: 2 }}
        >
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
            >
                <Typography variant="body2" color="text.secondary">
                    {currentYear} © <Box component="span" sx={{ color: 'primary.main' }}>{brand.productName}</Box>.
                </Typography>
                {footer?.developerName && (
                    <Typography variant="body2" color="text.secondary">
                        {footer.developerLabel}{' '}
                        <Link href={footer.developerUrl} target="_blank" rel="noopener noreferrer" color="secondary">
                            {footer.developerName}
                        </Link>
                    </Typography>
                )}
            </Stack>
        </Box>
    )
}

export default Footer
