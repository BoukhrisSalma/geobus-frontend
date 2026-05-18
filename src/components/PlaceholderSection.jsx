import React from 'react';
import * as Icons from 'lucide-react';

const PlaceholderSection = ({ title, icon }) => {
    const IconComponent = Icons[icon] || Icons.HelpCircle;

    return (
        <div style={{
            marginTop: '100px',
            height: 'calc(100vh - 150px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'white',
            borderRadius: '24px',
            boxShadow: 'var(--shadow-md)',
            padding: '40px',
            textAlign: 'center'
        }}>
            <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '24px'
            }}>
                <IconComponent size={40} />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>{title}</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', marginBottom: '32px' }}>
                Cette section est en cours de développement. Elle permettra de gérer les données relatives à {title.toLowerCase()}.
            </p>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px',
                width: '100%',
                maxWidth: '800px'
            }}>
                {[1, 2, 3].map(i => (
                    <div key={i} className="glass-card" style={{ height: '140px', backgroundColor: '#F8FAFC' }}></div>
                ))}
            </div>
        </div>
    );
};

export default PlaceholderSection;
