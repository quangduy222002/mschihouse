# Site: a plain plinth around the house only (group 'gnd', hidden in the cut views).
from lib import *

def build():
    set_cur('gnd', 0)
    # the paving stands 1 cm proud of the plinth: with coplanar tops it baked black
    box(-2.8, 19.0, -.35, -.16, -.7, 5.4, 'conc', s=False, w=True)
    box(14.25, 19.0, -.16, -.15, -.2, 4.9, 'paver', s=False, w=True)
