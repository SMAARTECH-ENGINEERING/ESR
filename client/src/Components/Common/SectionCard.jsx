import { Card, CardContent, CardHeader, Divider } from '@mui/material';

// MUI Card with an optional title row. `disablePadding` is for tables.
export default function SectionCard({ title, subtitle, action, children, disablePadding = false, sx }) {
  const hasHeader = title || action;
  return (
    <Card variant="outlined" sx={sx}>
      {hasHeader && (
        <CardHeader
          title={title}
          subheader={subtitle}
          action={action}
          titleTypographyProps={{ variant: 'h6' }}
          subheaderTypographyProps={{ variant: 'body2' }}
          sx={{ px: 3, '& .MuiCardHeader-action': { m: 0, alignSelf: 'center' } }}
        />
      )}
      {disablePadding ? (
        <>
          {hasHeader && <Divider />}
          {children}
        </>
      ) : (
        <CardContent sx={{ px: 3, pt: hasHeader ? 0 : 3, '&:last-child': { pb: 3 } }}>{children}</CardContent>
      )}
    </Card>
  );
}
